const express = require('express');
const router = express.Router();
const { requestQuotes, getQuotes,confirmBooking,cancelRide,getRideDetails,
    completeRide} = require('../controllers/rideController');

// Endpoint for frontend to start the process
router.post('/request-quotes', requestQuotes);

// Endpoint for frontend to poll for results
router.get('/get-quotes/:quoteID', getQuotes);
router.post('/confirm-booking', confirmBooking); // <-- Add this
router.post('/cancel-ride', cancelRide); // <-- Add this


// ... (other routes) ...
router.post('/complete-ride', completeRide); // <-- ADD THIS

router.post('/cancel-ride', cancelRide);

// --- 2. ADD THIS NEW ROUTE ---
// This must be LAST, as it's a dynamic route
router.get('/:rideID', getRideDetails);

module.exports = router;