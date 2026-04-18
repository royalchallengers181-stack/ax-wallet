const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Support = require('../models/Support');
const { protect } = require('../middleware/auth');

// POST /api/support — submit a ticket
router.post('/', [
  body('name').notEmpty().trim().withMessage('Name required'),
  body('message').notEmpty().trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const { name, message, phone } = req.body;
    const ticket = await Support.create({
      user: req.user?._id || null,
      name,
      phone: phone || req.user?.phone || '',
      message
    });

    res.json({ success: true, message: 'Support request submitted. We will contact you within 24 hours.', ticketId: ticket._id });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not submit support ticket' });
  }
});

module.exports = router;
