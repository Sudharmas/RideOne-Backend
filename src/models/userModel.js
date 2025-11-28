const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true, // Ensures no two users have the same email
    },
    phone: {
        type: String,
        required: true,
        unique: true, // Ensures no two users have the same phone number
    },
    password: {
        type: String,
        required: true,
        // Note: In a real app, we'd hash this! We'll stick to simple logic for now.
    },
    walletBalance: {
        type: Number,
        default: 0, // Users start with a zero balance
    },
    rideBooked: {
        type: Boolean,
        default: false, // Default to false, becomes true when they book
    },
}, {
    timestamps: true, // Automatically adds 'createdAt' and 'updatedAt' fields
});

// Create the model from the schema and export it
const User = mongoose.model('User', userSchema);
module.exports = User;