// src/controllers/paymentController.js
const Card = require('../models/cardModel');
const User = require('../models/userModel');

/**
 * @desc    Add a new payment card for a user
 * @route   POST /api/v1/payment/add-card
 * @access  Private (we need to know who the user is)
 */
const addCard = async (req, res) => {
    try {
        // In a real app, we'd get the user ID from an auth token.
        // For now, we'll get the user's phone from the request.
        const { cardHolderName, cardNumber, expiryDate, cvv, userPhone } = req.body;

        if (!cardHolderName || !cardNumber || !expiryDate || !cvv || !userPhone) {
            return res.status(400).json({ message: 'Please provide all card details and user phone.' });
        }

        const user = await User.findOne({ phone: userPhone });
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // --- WARNING: UNSAFE STORAGE ---
        // This is where you would call Stripe to get a token.
        // We are storing the card directly, which is NOT secure.

        const newCard = await Card.create({
            user: user._id,
            cardHolderName,
            cardNumber,
            expiryDate,
            cvv,
        });

        // We don't send the sensitive data back
        res.status(201).json({
            message: 'Card added successfully.',
            cardId: newCard._id,
            cardHolderName: newCard.cardHolderName,
        });

    } catch (error) {
        console.error('Add Card Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    addCard,
};