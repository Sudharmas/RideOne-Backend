const mongoose = require('mongoose');

const cancelledRideSchema = new mongoose.Schema({
    rideID: {
        type: String,
        required: true,
    },
    userPhone: String,
    userName: String,
    userEmail: String,

    from: String,
    to: String,
    platform: String,

    penaltyAmount: {
        type: Number,
        required: true,
    },
    cancelledBy: {
        type: String,
        enum: ['user', 'driver', 'platform'], // Who initiated the cancellation
    },
}, {
    timestamps: true,
});

const CancelledRide = mongoose.model('CancelledRide', cancelledRideSchema);
module.exports = CancelledRide;