const mongoose = require('mongoose');

const supportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  name: { type: String, required: true, trim: true },
  phone: { type: String, trim: true, default: '' },
  message: { type: String, required: true },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open'
  },
  adminNote: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Support', supportSchema);
