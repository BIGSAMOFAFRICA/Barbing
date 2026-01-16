const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    unique: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  barber: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  serviceAmount: {
    type: Number,
    required: true,
    min: 0
  },
  tipAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  platformFee: {
    type: Number,
    default: 0,
    min: 0
  },
  barberEarnings: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'NGN'
  },
  status: {
    type: String,
    enum: ['pending', 'escrow', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'transfer', 'wallet'],
    default: 'cash'
  },
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  paidAt: {
    type: Date
  },
  releasedAt: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: 200
  }
}, {
  timestamps: true
});

// Generate transaction ID before saving
paymentSchema.pre('save', function(next) {
  if (!this.transactionId) {
    this.transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  next();
});

// Calculate barber earnings (deduct platform fee)
paymentSchema.pre('save', function(next) {
  if (this.isModified('totalAmount') || this.isModified('platformFee')) {
    this.barberEarnings = this.totalAmount - this.platformFee;
  }
  next();
});

// Index for efficient queries
paymentSchema.index({ barber: 1, status: 1 });
paymentSchema.index({ client: 1 });
// booking and transactionId indexes already created by unique: true

module.exports = mongoose.model('Payment', paymentSchema);