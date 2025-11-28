// src/models/cardModel.js
const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    cardHolderName: {
        type: String,
        required: true,
    },
    cardNumber: {
        type: String, // Stored as a string to preserve leading zeros
        required: true,
    },
    expiryDate: {
        type: String, // e.g., "01/23"
        required: true,
    },
    // We would hash or encrypt the CVV, but for this project, we'll store it.
    // In a real app, you would NEVER store the CVV.
    cvv: {
        type: String,
        required: true,
    },
    // We can add a nickname for the card
    nickname: {
        type: String,
        default: 'My Card',
    },
}, {
    timestamps: true,
});

const Card = mongoose.model('Card', cardSchema);
module.exports = Card;