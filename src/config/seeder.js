// src/config/seeder.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars (we need our MONGO_URI)
dotenv.config({path:'./.env'}); // We point to the root .env file

// Load our models
const User = require('../models/userModel');
const Ride = require('../models/rideModel');
const CancelledRide = require('../models/cancelledRideModel');
const SuccessfulRide = require('../models/successfulRideModel');
const Card = require('../models/cardModel');
const QuoteRequest = require('../models/quoteRequestModel');

// Load our DB connection
const connectDB = require('./db');

connectDB();

// --- DUMMY DATA ---
const users = [
    {
        name: 'Sudharma',
        email: 'sudharmasuvarna.com',
        phone: '7483267532',
        password: '123456789',
        walletBalance: 100,
    },
    {
        name: 'Test User 2',
        email: 'user2@example.com',
        phone: '9876543211',
        password: 'password123',
        walletBalance: 50,
    },
];
// --------------------

// Import data into DB
const importData = async () => {
    try {
        // Clear existing data
        await destroyData(true); // 'true' for silent mode

        // Insert new data
        await User.insertMany(users);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

// Delete data from DB
const destroyData = async (silent = false) => {
    try {
        // We wipe everything!
        await User.deleteMany();
        await Ride.deleteMany();
        await CancelledRide.deleteMany();
        await SuccessfulRide.deleteMany();
        await Card.deleteMany();
        await QuoteRequest.deleteMany();

        if (!silent) {
            console.log('Data Destroyed!');
            process.exit();
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

// --- SCRIPT LOGIC ---
// This reads the command line argument
if (process.argv[2] === '-d') {
    // Run: node src/config/seeder.js -d
    destroyData();
} else {
    // Run: node src/config/seeder.js
    importData();
}