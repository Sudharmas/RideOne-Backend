// src/routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const { addCard } = require('../controllers/paymentController');

router.post('/add-card', addCard);

module.exports = router;