// Import our models
const User = require('../models/userModel');
const Ride = require('../models/rideModel');
const QuoteRequest = require('../models/quoteRequestModel');
const { v4: uuidv4 } = require('uuid'); // We'll use this to create ride IDs if not provided

/**
 * @desc    Handles a new booking from an external platform (WEBHOOK 1)
 * @route   POST /api/v1/webhook/platform-booking
 * @access  Private (should be secured, but public for now)
 */
const handlePlatformBooking = async (req, res) => {
    try {
        // 1. Get data from the external platform's webhook
        const { name, rideId, phone, email, from, to, platform } = req.body;

        // 2. Validate the incoming data
        if (!phone || !platform || !from || !to) {
            return res.status(400).json({ message: 'Missing required fields: phone, platform, from, to' });
        }

        // 3. Find our user and update their status
        // 'upsert: true' will create a new user if one isn't found
        // 'new: true' will return the updated (or new) user document
        const updatedUser = await User.findOneAndUpdate(
            { phone: phone },
            {
                $set: {
                    rideBooked: true,
                    // Update user details if they've changed, or set them if new
                    name: name,
                    email: email,
                },
            },
            { upsert: true, new: true }
        );

        // 4. Log this new ride in our database
        const newRide = await Ride.create({
            rideID: rideId || uuidv4(), // Use platform's rideId or generate one
            user: updatedUser._id, // Link to our user record
            userName: updatedUser.name,
            userPhone: updatedUser.phone,
            userEmail: updatedUser.email,
            from: from,
            to: to,
            platform: platform,
            status: 'ongoing', // We assume it's ongoing if it was booked
        });

        // 5. SIMULATION: Fan-out to other platforms
        // In a real app, this would be a complex loop of API calls.
        // For now, we just log it to the console.
        console.log('--- WEBHOOK 1 RECEIVED ---');
        console.log(`User ${updatedUser.phone} booked on ${platform}.`);
        console.log(`SIMULATING: Sending "block user" request to UBER...`);
        console.log(`SIMULATING: Sending "block user" request to NAMMA YATRI...`);
        console.log('---------------------------');

        // 6. Send a success response back to the platform that sent the webhook
        // This is crucial. Webhooks expect a fast 200 OK.
        res.status(200).json({ message: 'Booking received and processed.' });

    } catch (error) {
        console.error('Webhook Error:', error);
        // Send a 500 status so the platform knows it failed
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = {
    handlePlatformBooking,
};


// ... (existing handlePlatformBooking function)

/**
 * @desc    Handles incoming ride quotes from platforms (WEBHOOK 2)
 * @route   POST /api/v1/webhook/ride-quote
 * @access  Public
 */
const handleRideQuote = async (req, res) => {
    try {
        // 1. Get the quoteID from the query parameter
        const { quoteID } = req.query;

        // 2. Get the quote details from the platform's webhook body
        const { platform, price, driverName, driverLocation, rideType } = req.body;

        if (!quoteID) {
            return res.status(400).json({ message: 'Missing quoteID in query parameter.' });
        }

        if (!platform || !price) {
            return res.status(400).json({ message: 'Missing platform or price in body.' });
        }

        // 3. Find the matching QuoteRequest and push the new quote into its array
        const updatedQuoteRequest = await QuoteRequest.findByIdAndUpdate(
            quoteID,
            {
                $push: { // $push adds an item to an array
                    quotes: {
                        platform,
                        price,
                        driverName,
                        driverLocation,
                        rideType,
                    }
                }
            },
            { new: true } // Return the updated document
        );

        if (!updatedQuoteRequest) {
            console.warn(`Webhook received for unknown or expired quoteID: ${quoteID}`);
            // We still send a 200 OK so the platform doesn't retry
            return res.status(200).json({ message: 'Request unknown or expired.' });
        }

        console.log(`--- QUOTE RECEIVED (WEBHOOK 2) ---`);
        console.log(`Quote from ${platform} for ${price} added to request ${quoteID}`);
        console.log(`---------------------------------`);

        // 4. Send a 200 OK to the platform
        res.status(200).json({ message: 'Quote received.' });

    } catch (error)
    {
        console.error('Quote Webhook Error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};


module.exports = {
    handlePlatformBooking,
    handleRideQuote, // <-- Add this
};