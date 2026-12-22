const express = require('express');
const {
  createPaymentOrder,
  verifyPayment,
  handlePaymentFailure,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/create-order', createPaymentOrder);
router.post('/verify', verifyPayment);
router.post('/failure', handlePaymentFailure);

module.exports = router;
