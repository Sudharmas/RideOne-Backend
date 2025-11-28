const express = require('express');
const router = express.Router();

// Import the controller function
const { handlePlatformBooking ,handleRideQuote} = require('../controllers/webhookController');

// This is our WEBHOOK1 endpoint
router.post('/platform-booking', handlePlatformBooking);

router.post('/ride-quote', handleRideQuote); // <-- Add this

module.exports = router;