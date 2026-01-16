const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    unique: true // One review per booking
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
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true,
    maxlength: 500
  },
  serviceQuality: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  punctuality: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  professionalism: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  tip: {
    amount: {
      type: Number,
      default: 0,
      min: 0
    },
    currency: {
      type: String,
      default: 'NGN'
    }
  },
  isVisible: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
reviewSchema.index({ barber: 1, rating: -1 });
reviewSchema.index({ client: 1 });
// booking index already created by unique: true

module.exports = mongoose.model('Review', reviewSchema);