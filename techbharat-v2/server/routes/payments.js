const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, getKey } = require('../controllers/paymentController');

// Public routes — no auth needed for payment
router.get('/key', getKey);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);

module.exports = router;
