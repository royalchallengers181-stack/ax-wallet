const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const { getRazorpay } = require('../config/razorpay');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const BONUS_THRESHOLD = 100;      // ₹100 minimum for bonus
const BONUS_PERCENTAGE = 4;       // 4% bonus

// POST /api/payment/create-order
router.post('/create-order', protect, [
  body('amount').isInt({ min: 10, max: 100000 }).withMessage('Amount must be between ₹10 and ₹1,00,000')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { amount } = req.body;

  try {
    const razorpay = getRazorpay();

    const order = await razorpay.orders.create({
      amount: amount * 100,         // Convert to paise
      currency: 'INR',
      receipt: `ax_${req.user._id}_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
        phone: req.user.phone
      }
    });

    // Store pending transaction
    await Transaction.create({
      user: req.user._id,
      type: 'credit',
      category: 'add_money',
      amount: amount,
      status: 'pending',
      razorpayOrderId: order.id,
      description: `Add money ₹${amount}`,
      idempotencyKey: order.id
    });

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency
      },
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Could not create payment order' });
  }
});

// POST /api/payment/verify
router.post('/verify', protect, [
  body('razorpay_order_id').notEmpty(),
  body('razorpay_payment_id').notEmpty(),
  body('razorpay_signature').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  try {
    // --- 1. Verify Razorpay signature ---
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
    }

    // --- 2. Find pending transaction ---
    const transaction = await Transaction.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
      status: 'pending'
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found or already processed' });
    }

    // --- 3. Update transaction ---
    transaction.status = 'success';
    transaction.razorpayPaymentId = razorpay_payment_id;
    transaction.razorpaySignature = razorpay_signature;
    await transaction.save();

    // --- 4. Credit user balance ---
    const user = await User.findById(req.user._id);
    user.balance += transaction.amount;
    user.totalEarned += transaction.amount;

    // --- 5. Apply 4% bonus if amount >= ₹100 ---
    let bonusAmount = 0;
    if (transaction.amount >= BONUS_THRESHOLD) {
      bonusAmount = Math.floor((transaction.amount * BONUS_PERCENTAGE) / 100);
      user.balance += bonusAmount;
      user.totalEarned += bonusAmount;

      await Transaction.create({
        user: user._id,
        type: 'bonus',
        category: 'bonus_4pct',
        amount: bonusAmount,
        description: `4% bonus on ₹${transaction.amount} recharge`,
        status: 'success',
        idempotencyKey: `bonus_${razorpay_payment_id}`
      });
    }

    await user.save();

    res.json({
      success: true,
      message: 'Payment verified and wallet credited',
      amountAdded: transaction.amount,
      bonusAdded: bonusAmount,
      newBalance: user.balance
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed' });
  }
});

module.exports = router;
