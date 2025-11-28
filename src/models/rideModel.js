const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
    rideID: {
        type: String,
        required: true,
        unique: true, // Each ride must have a unique ID
    },
    user: {
        type: mongoose.Schema.Types.ObjectId, // Links to a user in the 'User' collection
        ref: 'User',
        required: true,
    },
    // We can store denormalized user data for quick lookups
    userName: String,
    userPhone: String,
    userEmail: String,

    from: {
        type: String,
        required: true,
    },
    to: {
        type: String,
        required: true,
    },
    platform: {
        type: String,
        required: true, // e.g., "Ola", "Uber", "RideOneApp"
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'ongoing', 'completed', 'cancelled'],
        default: 'pending',
    },
    driverDetails: {
        name: String,
        driverID: String,
    },
    price: Number,
}, {
    timestamps: true,
});

const Ride = mongoose.model('Ride', rideSchema);
module.exports = Ride;