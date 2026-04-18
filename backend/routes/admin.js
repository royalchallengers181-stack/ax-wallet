const express = require('express');
const router = express.Router();
const { adminOnly, protect, generateToken } = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Support = require('../models/Support');

// POST /api/admin/login — Admin login with secret key
router.post('/login', async (req, res) => {
  const { secretKey } = req.body;
  if (secretKey !== process.env.ADMIN_SECRET_KEY) {
    return res.status(401).json({ success: false, message: 'Invalid admin key' });
  }

  let admin = await User.findOne({ isAdmin: true });
  if (!admin) {
    admin = await User.create({
      phone: '+000000000000',
      isAdmin: true,
      name: 'Admin'
    });
  }

  const token = generateToken(admin._id);
  res.json({ success: true, token });
});

// All routes below require admin auth
router.use(adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalTx, revenue] = await Promise.all([
      User.countDocuments({ isAdmin: false }),
      Transaction.countDocuments({ status: 'success' }),
      Transaction.aggregate([
        { $match: { status: 'success', category: 'add_money' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const totalRevenue = revenue[0]?.total || 0;

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalTransactions: totalTx,
        totalRevenue,
        activeUsers: await User.countDocuments({ isBlocked: false, isAdmin: false })
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not fetch stats' });
  }
});

// GET /api/admin/users?page=1&search=
router.get('/users', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 20;
  const skip = (page - 1) * limit;
  const search = req.query.search || '';

  const query = {
    isAdmin: false,
    ...(search && { phone: { $regex: search, $options: 'i' } })
  };

  const [users, total] = await Promise.all([
    User.find(query).select('-firebaseUid').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query)
  ]);

  res.json({ success: true, users, pagination: { page, total, pages: Math.ceil(total / limit) } });
});

// GET /api/admin/transactions?page=1
router.get('/transactions', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 30;
  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    Transaction.find().populate('user', 'phone name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Transaction.countDocuments()
  ]);

  res.json({ success: true, transactions, pagination: { page, total, pages: Math.ceil(total / limit) } });
});

// PUT /api/admin/users/:id/block
router.put('/users/:id/block', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ success: true, message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, isBlocked: user.isBlocked });
});

// POST /api/admin/users/:id/credit — manually credit/debit a user
router.post('/users/:id/credit', async (req, res) => {
  const { amount, type, description } = req.body;
  if (!amount || !type) return res.status(400).json({ success: false, message: 'amount and type required' });

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  const parsedAmount = parseFloat(amount);

  if (type === 'credit') {
    user.balance += parsedAmount;
    user.totalEarned += parsedAmount;
  } else if (type === 'debit') {
    if (user.balance < parsedAmount) return res.status(400).json({ success: false, message: 'Insufficient balance' });
    user.balance -= parsedAmount;
  }
  await user.save();

  await Transaction.create({
    user: user._id,
    type,
    category: type === 'credit' ? 'admin_credit' : 'admin_debit',
    amount: parsedAmount,
    description: description || `Admin ${type}`,
    status: 'success',
    idempotencyKey: `admin_${type}_${user._id}_${Date.now()}`
  });

  res.json({ success: true, newBalance: user.balance });
});

// GET /api/admin/support
router.get('/support', async (req, res) => {
  const tickets = await Support.find().populate('user', 'phone').sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, tickets });
});

// PUT /api/admin/support/:id
router.put('/support/:id', async (req, res) => {
  const ticket = await Support.findByIdAndUpdate(req.params.id, {
    status: req.body.status,
    adminNote: req.body.adminNote
  }, { new: true });
  res.json({ success: true, ticket });
});

module.exports = router;
