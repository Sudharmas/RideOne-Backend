const mongoose = require('mongoose');

const successfulRideSchema = new mongoose.Schema({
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

    driverName: String,
    driverID: String,

    finalPrice: Number,
}, {
    timestamps: true,
});

const SuccessfulRide = mongoose.model('SuccessfulRide', successfulRideSchema);
module.exports = SuccessfulRide;