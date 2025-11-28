const express = require('express');
const router = express.Router();

// Import the controller functions
const { signup, login } = require('../controllers/authController');

// Define the signup route
// When a POST request hits '/signup', it will run the signup function
router.post('/signup', signup);

// Define the login route
router.post('/login', login);

module.exports = router;