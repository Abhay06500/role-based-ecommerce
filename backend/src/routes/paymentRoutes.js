const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  createOrder,
  verifyPayment,
  completeDemoPayment,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many payment requests.' },
});

router.use(protect);
router.use(paymentLimiter);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.post('/demo-complete', completeDemoPayment);

module.exports = router;
