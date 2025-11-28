// Import the 'mongoose' library, our ODM for MongoDB
const mongoose = require('mongoose');

// Define an asynchronous function to connect to the database
const connectDB = async () => {
    try {
        // Attempt to connect to MongoDB using the URI from our environment variables
        const conn = await mongoose.connect(process.env.MONGO_URI);

        // If connection is successful, log the host it connected to
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        // If an error occurs, log the error message
        console.error(`Error: ${error.message}`);
        // Exit the Node.js process with a failure code (1)
        process.exit(1);
    }
};

// Export the connectDB function so it can be used in other files
module.exports = connectDB;