// src/controllers/rideController.js
const QuoteRequest = require('../models/quoteRequestModel.js');
const User = require('../models/userModel.js');
const Ride = require('../models/rideModel.js');
const CancelledRide = require('../models/cancelledRideModel');
const { v4: uuidv4 } = require('uuid');
// --- 1. IMPORT OUR NEW HELPERS ---
const { geocode, getRouteDetails, getUberQuote } = require('../utils/locationApi');
const SuccessfulRide = require('../models/successfulRideModel');

/**
 * @desc    Step 1: User from our frontend requests ride quotes
 * @route   POST /api/v1/rides/request-quotes
 * @access  Private
 */
const requestQuotes = async (req, res) => {
    try {
        // --- 1. GET THE NEW vehicleType FROM THE BODY ---
        const { phone, from, to, vehicleType } = req.body;

        if (!vehicleType) {
            return res.status(400).json({ message: 'Missing vehicleType.' });
        }

        const user = await User.findOne({ phone: phone });
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // --- 2. GET COORDS AND DISTANCE (no change) ---
        let fromCoords, toCoords, routeDetails;
        try {
            fromCoords = await geocode(from);
            toCoords = await geocode(to);
            routeDetails = await getRouteDetails(fromCoords, toCoords);
        } catch (mapError) {
            return res.status(400).json({ message: `Location error: ${mapError.message}` });
        }

        // --- 3. CALCULATE 'RideOne' PRICE *BASED ON VEHICLE* ---
        const distanceInKm = routeDetails.distance / 1000;

        // Define price multipliers
        let pricePerKm = 12; // Default (Car)
        let baseFee = 30;    // Default (Car)

        if (vehicleType === 'Bike') {
            pricePerKm = 7;
            baseFee = 15;
        } else if (vehicleType === 'Auto') {
            pricePerKm = 10;
            baseFee = 25;
        }

        const rideOnePrice = Math.round((distanceInKm * pricePerKm) + baseFee);

        const rideOneQuote = {
            platform: "RideOne",
            price: rideOnePrice,
            driverName: "Ganesh",
            driverLocation: "1km away",
            rideType: vehicleType, // Use the selected vehicle type
        };

        // --- 4. CREATE QUOTE REQUEST (no change) ---
        const newQuoteRequest = await QuoteRequest.create({
            user: user._id,
            from: from,
            to: to,
            quotes: [rideOneQuote],
        });

        const quoteID = newQuoteRequest._id;

        // --- 5. ASYNCHRONOUSLY REQUEST EXTERNAL QUOTES ---
        console.log('--- RIDE QUOTE REQUESTED ---');
        console.log(`User ${user.phone} wants a ${vehicleType} from ${from} to ${to}.`);

        // Pass vehicleType to external fetchers
        getUberQuote(fromCoords, toCoords, vehicleType, quoteID);

        console.log('SIMULATING: Requesting quotes from other platforms...');
        console.log('-----------------------------');

        // 6. Immediately send the quoteID back (no change)
        res.status(202).json({
            message: 'Quote request accepted. Fetching quotes.',
            quoteID: quoteID,
        });

    } catch (error) {
        console.error('Quote Request Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};
/**
 * @desc    Step 3: Frontend polls this endpoint to get new quotes
 * @route   GET /api/v1/rides/get-quotes/:quoteID
 * @access  Private
 */
const getQuotes = async (req, res) => {
    // ... (This function remains exactly the same)
    try {
        const quoteID = req.params.quoteID;
        const quoteRequest = await QuoteRequest.findById(quoteID);
        if (!quoteRequest) {
            return res.status(404).json({ message: 'Quote request not found or has expired.' });
        }
        res.status(200).json({
            quoteID: quoteRequest._id,
            from: quoteRequest.from,
            to: quoteRequest.to,
            quotes: quoteRequest.quotes,
        });
    } catch (error) {
        console.error('Get Quotes Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Step 4: User selects a quote and confirms the booking
 * @route   POST /api/v1/rides/confirm-booking
 * @access  Private
 */
const confirmBooking = async (req, res) => {
    // ... (This function remains exactly the same)
    try {
        const { quoteID, selectedPlatform } = req.body;
        if (!quoteID || !selectedPlatform) {
            return res.status(400).json({ message: 'Missing quoteID or selectedPlatform.' });
        }
        const quoteRequest = await QuoteRequest.findById(quoteID);
        if (!quoteRequest) {
            return res.status(404).json({ message: 'Quote request not found or has expired.' });
        }
        const selectedQuote = quoteRequest.quotes.find(
            (q) => q.platform === selectedPlatform
        );
        if (!selectedQuote) {
            return res.status(404).json({ message: 'Selected quote/platform not found.' });
        }
        const user = await User.findByIdAndUpdate(
            quoteRequest.user,
            { $set: { rideBooked: true } },
            { new: true }
        );
        const newRide = await Ride.create({
            rideID: uuidv4(),
            user: user._id,
            userName: user.name,
            userPhone: user.phone,
            userEmail: user.email,
            from: quoteRequest.from,
            to: quoteRequest.to,
            platform: selectedQuote.platform,
            status: 'accepted',
            driverDetails: {
                name: selectedQuote.driverName,
                driverID: "Not-Provided-By-Quote",
            },
            price: selectedQuote.price,
        });
        console.log('--- RIDE BOOKING CONFIRMED ---');
        console.log(`User ${user.phone} confirmed with ${selectedQuote.platform}`);
        await QuoteRequest.findByIdAndDelete(quoteID);
        res.status(201).json({
            message: 'Ride successfully booked!',
            rideDetails: newRide,
        });
    } catch (error) {
        console.error('Confirm Booking Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    User or Driver cancels a ride
 * @route   POST /api/v1/rides/cancel-ride
 * @access  Private
 */
const cancelRide = async (req, res) => {
    // ... (This function remains exactly the same)
    try {
        const { rideID, cancelledBy } = req.body;
        if (!rideID || !cancelledBy) {
            return res.status(400).json({ message: 'Missing rideID or cancelledBy field.' });
        }
        const ride = await Ride.findOne({ rideID: rideID });
        if (!ride) {
            return res.status(404).json({ message: 'Active ride not found.' });
        }
        const penalty = Math.max(50, (ride.price || 0) / 2);
        const updatedUser = await User.findByIdAndUpdate(
            ride.user,
            {
                $set: { rideBooked: false },
                $inc: { walletBalance: -penalty }
            },
            { new: true }
        );
        await CancelledRide.create({
            rideID: ride.rideID,
            userPhone: ride.userPhone,
            userName: ride.userName,
            userEmail: ride.userEmail,
            from: ride.from,
            to: ride.to,
            platform: ride.platform,
            penaltyAmount: penalty,
            cancelledBy: cancelledBy,
        });
        await Ride.deleteOne({ rideID: ride.rideID });
        console.log('--- RIDE CANCELLED ---');
        console.log(`User ${updatedUser.phone} is now free to book.`);
        res.status(200).json({
            message: 'Ride successfully cancelled.',
            penaltyApplied: penalty,
            newWalletBalance: updatedUser.walletBalance,
        });
    } catch (error) {
        console.error('Cancel Ride Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Get details for a single confirmed ride
 * @route   GET /api/v1/rides/:rideID
 * @access  Private
 */
const getRideDetails = async (req, res) => {
    try {
        const ride = await Ride.findOne({ rideID: req.params.rideID });

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found.' });
        }

        // We also need the coordinates, which aren't stored on the ride.
        // We'll geocode the 'from' and 'to' strings.
        const fromCoords = await geocode(ride.from);
        const toCoords = await geocode(ride.to);

        // Send back a new object with all the data
        res.status(200).json({
            ride,
            fromCoords,
            toCoords,
        });

    } catch (error) {
        console.error('Get Ride Details Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Mark a ride as completed
 * @route   POST /api/v1/rides/complete-ride
 * @access  Private
 */
const completeRide = async (req, res) => {
    try {
        const { rideID } = req.body;

        if (!rideID) {
            return res.status(400).json({ message: 'Missing rideID.' });
        }

        // 1. Find the active ride
        const ride = await Ride.findOne({ rideID: rideID });
        if (!ride) {
            return res.status(404).json({ message: 'Active ride not found.' });
        }

        // 2. Set the user's 'rideBooked' status to false
        await User.findByIdAndUpdate(ride.user, {
            $set: { rideBooked: false },
        });

        // 3. Log the ride in the 'SuccessfulRides' collection
        await SuccessfulRide.create({
            rideID: ride.rideID,
            userPhone: ride.userPhone,
            userName: ride.userName,
            userEmail: ride.userEmail,
            from: ride.from,
            to: ride.to,
            platform: ride.platform,
            driverName: ride.driverDetails?.name,
            driverID: ride.driverDetails?.driverID,
            finalPrice: ride.price,
        });

        // 4. Remove the ride from the active 'Rides' collection
        await Ride.deleteOne({ rideID: ride.rideID });

        // 5. SIMULATION: Notify all platforms the ride is complete
        console.log('--- RIDE COMPLETED ---');
        console.log(`Ride ${rideID} is complete. User is free to book.`);
        console.log(`SIMULATING: Sending "unblock user" to all platforms...`);
        console.log('-----------------------');

        res.status(200).json({ message: 'Ride successfully completed.' });

    } catch (error) {
        console.error('Complete Ride Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    requestQuotes,
    getQuotes,
    confirmBooking,
    cancelRide,
    getRideDetails, // <-- ADD THIS
    completeRide,
};