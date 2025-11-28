const User = require('../models/userModel');

/**
 * @desc    Register a new user
 * @route   POST /api/v1/auth/signup
 * @access  Public
 */
const signup = async (req, res) => {
    // ... (our existing signup function - no changes here)
    try {
        // Get user details from the request body
        const { name, email, phone, password } = req.body;

        // 1. Validation: Check if all fields are provided
        if (!name || !email || !phone || !password) {
            return res.status(400).json({ message: 'Please provide all required fields.' });
        }

        // 2. Check for existing user (either email or phone)
        const existingUser = await User.findOne({ $or: [{ email }, { phone }] });

        if (existingUser) {
            return res.status(400).json({ message: 'User with this email or phone already exists.' });
        }

        // 3. Create the new user
        // We're saving the password as plain text as requested
        const user = await User.create({
            name,
            email,
            phone,
            password,
        });

        // 4. Send a successful response
        // We send back the user data (excluding the password)
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            walletBalance: user.walletBalance,
            rideBooked: user.rideBooked,
        });

    } catch (error) {
        console.error('Signup Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Authenticate a user (Login)
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = async (req, res) => {
    try {
        // Get credentials from the request body
        const { phone, password } = req.body;

        // 1. Validation: Check if fields are provided
        if (!phone || !password) {
            return res.status(400).json({ message: 'Please provide phone and password.' });
        }

        // 2. Find user by phone number
        const user = await User.findOne({ phone: phone });

        // 3. Check if user exists
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        // 4. Check if password matches (simple logic)
        if (user.password !== password) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        // 5. Send successful login response
        // We send the same data as signup, excluding the password
        res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            walletBalance: user.walletBalance,
            rideBooked: user.rideBooked,
        });

    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};


// Export both functions
module.exports = {
    signup,
    login, // Add login here
};