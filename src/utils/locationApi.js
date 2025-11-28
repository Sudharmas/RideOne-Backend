// src/utils/locationApi.js
const axios = require('axios');
const QuoteRequest = require('../models/quoteRequestModel'); // To save the quote

const MAPBOX_TOKEN = process.env.MAPBOX_TOKEN;
const UBER_TOKEN = process.env.UBER_SERVER_TOKEN;

/**
 * 1. MAPBOX: Converts an address string to coordinates
 * @param {string} address - e.g., "Majestic, Bangalore"
 * @returns {Array<number>} [longitude, latitude]
 */
const geocode = async (address) => {
    try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${MAPBOX_TOKEN}&limit=1&country=IN`;
        const response = await axios.get(url);
        if (response.data.features && response.data.features.length > 0) {
            return response.data.features[0].center; // [lng, lat]
        }
        throw new Error('Location not found');
    } catch (error) {
        console.error('Geocode Error:', error.message);
        throw new Error('Geocode Error');
    }
};

/**
 * 2. MAPBOX: Gets route distance
 * @param {Array<number>} startCoords - [lng, lat]
 * @param {Array<number>} endCoords - [lng, lat]
 * @returns {number} Distance in meters
 */
const getRouteDetails = async (startCoords, endCoords) => {
    try {
        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${startCoords.join(',')};${endCoords.join(',')}?access_token=${MAPBOX_TOKEN}`;
        const response = await axios.get(url);
        if (response.data.routes && response.data.routes.length > 0) {
            return {
                distance: response.data.routes[0].distance, // in meters
                duration: response.data.routes[0].duration, // in seconds
            };
        }
        throw new Error('Route not found');
    } catch (error) {
        console.error('Mapbox Directions Error:', error.message);
        throw new Error('Route Error');
    }
};

/**
 * 3. UBER: Fetches a quote and pushes it to our WEBHOOK2
 */
// ... (geocode and getRouteDetails functions) ...

/**
 * 3. UBER: Fetches a quote and pushes it to our WEBHOOK2
 */
const getUberQuote = async (startCoords, endCoords, vehicleType, quoteID) => {
    if (!UBER_TOKEN) {
        console.log('SKIPPING UBER: No UBER_SERVER_TOKEN in .env file.');
        return;
    }

    // Map our types to Uber types
    let uberProduct = 'UberGo'; // Default
    if (vehicleType === 'Bike') {
        uberProduct = 'UberMoto';
    } else if (vehicleType === 'Auto') {
        uberProduct = 'UberAuto';
    }

    console.log(`--- Requesting ${uberProduct} quote from Uber ---`);

    try {
        const uberApi = axios.create({ /* ... (no change) */ });

        const response = await uberApi.get('/estimates/price', {
            params: { /* ... (no change) */ }
        });

        // --- Find the matching ride type ---
        const matchingRide = response.data.prices.find(p => p.display_name === uberProduct);

        if (!matchingRide) {
            console.log(`No ${uberProduct} price found.`);
            return;
        }

        const uberQuote = {
            platform: "Uber",
            price: matchingRide.low_estimate,
            driverName: "Nearby Driver",
            driverLocation: `${Math.floor(matchingRide.duration / 60)} mins away`,
            rideType: matchingRide.display_name,
        };

        // --- PUSH TO OUR WEBHOOK2 (no change) ---
        await QuoteRequest.findByIdAndUpdate(quoteID, {
            $Push: { quotes: uberQuote }
        });
        console.log('--- Uber quote added successfully ---');

    } catch (error) {
        console.error('Uber API Error:', error.response ? error.response.data : error.message);
    }
};


module.exports = {
    geocode,
    getRouteDetails,
    getUberQuote
};