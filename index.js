// Import the 'dotenv' library to load environment variables
require('dotenv').config();

// Import our database connection function
const connectDB = require('./src/config/db');

// Import the 'express' library
const express = require('express');
const cors = require('cors'); // <-- 1. IMPORT CORS
// --- Connect to Database ---
// We call the function right away to establish the connection
connectDB();
// --------------------------

// Create an instance of the Express application
const app = express();
app.use(cors()); // <-- 2. USE CORS. This tells your server to allow all origins.qx
app.use(express.json());
// Define the port the server will run on
const PORT = process.env.PORT || 5000;

// A simple test route to make sure our server is working
app.get('/', (req, res) => {
    res.send('Hello from the RideOne API!');
});


const authRoutes = require('./src/routes/authRoutes');
app.use('/api/v1/auth', authRoutes);

// ... (imports)

// --- Import Routes ---
const webhookRoutes = require('./src/routes/webhookRoutes');

const rideRoutes = require('./src/routes/rideRoutes');
const paymentRoutes = require('./src/routes/paymentRoutes'); // <-- 1. IMPORT THIS
// ... (app.get('/') test route)

// --- Mount Routes ---
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/webhook', webhookRoutes);
app.use('/api/v1/rides', rideRoutes);
app.use('/api/v1/payment', paymentRoutes); // <-- 2. MOUNT THIS

// ... (app.listen)

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
});