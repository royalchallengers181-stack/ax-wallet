const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

// GET /api/wallet/balance
router.get('/balance', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, balance: user.balance, totalEarned: user.totalEarned });
});

// GET /api/wallet/transactions?page=1&limit=20
router.get('/transactions', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      Transaction.find({ user: req.user._id, status: { $ne: 'pending' } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Transaction.countDocuments({ user: req.user._id, status: { $ne: 'pending' } })
    ]);

    res.json({
      success: true,
      transactions,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not fetch transactions' });
  }
});

// GET /api/wallet/referral-stats
router.get('/referral-stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const referralTx = await Transaction.find({
      user: req.user._id,
      category: 'referral_bonus',
      status: 'success'
    }).populate('referralUserId', 'phone createdAt').lean();

    res.json({
      success: true,
      referralCode: user.referralCode,
      referralCount: user.referralCount,
      referralEarnings: referralTx.reduce((sum, t) => sum + t.amount, 0),
      referrals: referralTx.map(t => ({
        phone: t.referralUserId?.phone ? maskPhone(t.referralUserId.phone) : 'Unknown',
        date: t.createdAt,
        bonus: t.amount
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not fetch referral stats' });
  }
});

function maskPhone(phone) {
  return phone.replace(/(\+?\d{2,3})\d{6}(\d{2})/, '$1xxxxxx$2');
}

module.exports = router;
