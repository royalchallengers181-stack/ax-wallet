const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { verifyFirebaseToken } = require('../config/firebase');
const { generateToken, protect } = require('../middleware/auth');

// POST /api/auth/verify-otp
// Verify Firebase OTP token and login/register user
router.post('/verify-otp', [
  body('idToken').notEmpty().withMessage('Firebase ID token is required'),
  body('referralCode').optional().trim()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { idToken, referralCode, name } = req.body;

  try {
    // Verify token with Firebase Admin
    const firebaseResult = await verifyFirebaseToken(idToken);

    if (!firebaseResult.success) {
      return res.status(401).json({ success: false, message: 'Invalid OTP token: ' + firebaseResult.error });
    }

    const { uid, phone } = firebaseResult;

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number not found in token' });
    }

    // Check if user exists
    let user = await User.findOne({ phone });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;

      // Handle referral
      let referrer = null;
      if (referralCode) {
        referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
      }

      // Create new user
      user = await User.create({
        phone,
        name: name || '',
        firebaseUid: uid,
        referredBy: referrer?._id || null
      });

      // Give referral bonus to referrer
      if (referrer && referrer._id.toString() !== user._id.toString()) {
        referrer.balance += 50;
        referrer.totalEarned += 50;
        referrer.referralCount += 1;
        await referrer.save();

        await Transaction.create({
          user: referrer._id,
          type: 'credit',
          category: 'referral_bonus',
          amount: 50,
          description: `Referral bonus for inviting ${phone}`,
          status: 'success',
          referralUserId: user._id,
          idempotencyKey: `referral_${referrer._id}_${user._id}`
        });
      }
    }

    user.lastLogin = new Date();
    user.firebaseUid = uid;
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      isNewUser,
      token,
      user: {
        _id: user._id,
        phone: user.phone,
        name: user.name,
        balance: user.balance,
        referralCode: user.referralCode,
        totalEarned: user.totalEarned,
        profileComplete: user.profileComplete,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ success: false, message: 'Server error during authentication' });
  }
});

// PUT /api/auth/profile — update name/email
router.put('/profile', protect, [
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('email').optional().isEmail().normalizeEmail()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, email } = req.body;
    req.user.name = name;
    if (email) req.user.email = email;
    req.user.profileComplete = true;
    await req.user.save();

    res.json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not update profile' });
  }
});

// GET /api/auth/me — get current user
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
