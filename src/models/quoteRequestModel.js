const mongoose = require('mongoose');

const quoteRequestSchema = new mongoose.Schema({
    // We don't need a full-blown unique ID,
    // the MongoDB _id will work perfectly as our 'quoteID'.
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    from: { type: String, required: true },
    to: { type: String, required: true },

    // This array will hold the quotes as they come in from webhooks
    quotes: [
        {
            platform: String, // 'Ola', 'Uber', etc.
            price: Number,
            driverName: String,
            driverLocation: String, // e.g., "2km away"
            rideType: String, // 'bike', 'car', etc.
        }
    ],
    status: {
        type: String,
        enum: ['pending', 'completed', 'expired'],
        default: 'pending',
    },
}, {
    timestamps: true, // Automatically expires after a few minutes
});

// Create an index to automatically delete documents after 10 minutes
// This keeps our collection clean from incomplete requests.
quoteRequestSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 });

const QuoteRequest = mongoose.model('QuoteRequest', quoteRequestSchema);
module.exports = QuoteRequest;