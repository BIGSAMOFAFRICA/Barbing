const express = require('express');
const mongoose = require('mongoose');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const auth = require('../middleware/auth');

const router = express.Router();

// Submit review and rating
router.post('/', auth, async (req, res) => {
  try {
    const { bookingId, rating, comment, serviceQuality, punctuality, professionalism, tipAmount } = req.body;

    // Validate input
    if (!bookingId || !rating || !comment || !serviceQuality || !punctuality || !professionalism) {
      return res.status(400).json({ message: 'All rating fields are required' });
    }

    // Check if booking exists and belongs to client
    const booking = await Booking.findById(bookingId).populate('barber', 'name email');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.client.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if booking is completed and verified by client
    if (booking.status !== 'completed' || !booking.clientVerified) {
      return res.status(400).json({ message: 'Booking must be completed and verified to submit review' });
    }

    // ESCROW PROTECTION: Ensure payment is in escrow before allowing review
    let payment = await Payment.findOne({ booking: bookingId });
    if (!payment || payment.status !== 'escrow') {
      return res.status(400).json({ message: 'Payment must be secured in escrow before submitting review' });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ booking: bookingId });
    if (existingReview) {
      return res.status(400).json({ message: 'Review already submitted for this booking' });
    }

    // Create review
    const review = new Review({
      booking: bookingId,
      client: req.user.userId,
      barber: booking.barber._id,
      rating,
      comment,
      serviceQuality,
      punctuality,
      professionalism,
      tip: {
        amount: tipAmount || 0,
        currency: 'NGN'
      }
    });

    await review.save();

    // Update booking review status
    booking.reviewStatus = 'submitted';
    await booking.save();

    // Handle payment release from escrow with tip
    const totalServiceAmount = booking.service.price;
    const totalTipAmount = tipAmount || 0;
    const totalAmount = totalServiceAmount + totalTipAmount;
    const platformFee = Math.round(totalAmount * 0.05); // 5% platform fee
    const barberEarnings = totalAmount - platformFee;

    // Update existing escrow payment record
    payment.tipAmount = totalTipAmount;
    payment.totalAmount = totalAmount;
    payment.platformFee = platformFee;
    payment.barberEarnings = barberEarnings;
    payment.status = 'completed'; // Release from escrow
    payment.releasedAt = new Date();
    await payment.save();

    // Update booking payment status
    booking.paymentStatus = 'released';
    await booking.save();

    // Populate the review for response
    const populatedReview = await Review.findById(review._id)
      .populate('client', 'name profilePicture')
      .populate('barber', 'name profilePicture');

    res.status(201).json({
      message: 'Review submitted successfully and payment released to barber',
      review: populatedReview,
      payment: {
        totalAmount,
        tipAmount: totalTipAmount,
        barberEarnings
      }
    });
  } catch (error) {
    console.error('Submit review error:', error);
    res.status(500).json({ message: 'Server error during review submission' });
  }
});

// Get reviews for a barber
router.get('/barber/:barberId', async (req, res) => {
  try {
    const { barberId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const reviews = await Review.find({ barber: barberId, isVisible: true })
      .populate('client', 'name profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const totalReviews = await Review.countDocuments({ barber: barberId, isVisible: true });

    // Calculate average ratings
    const avgRatings = await Review.aggregate([
      { $match: { barber: new mongoose.Types.ObjectId(barberId), isVisible: true } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          avgServiceQuality: { $avg: '$serviceQuality' },
          avgPunctuality: { $avg: '$punctuality' },
          avgProfessionalism: { $avg: '$professionalism' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    res.json({
      reviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit),
        totalReviews
      },
      averageRatings: avgRatings[0] || {
        avgRating: 0,
        avgServiceQuality: 0,
        avgPunctuality: 0,
        avgProfessionalism: 0,
        totalReviews: 0
      }
    });
  } catch (error) {
    console.error('Get barber reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get client's reviews
router.get('/client', auth, async (req, res) => {
  try {
    const reviews = await Review.find({ client: req.user.userId })
      .populate('barber', 'name profilePicture')
      .populate('booking', 'service appointmentDate appointmentTime')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error('Get client reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update review visibility (for barber)
router.put('/:reviewId/visibility', auth, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { isVisible } = req.body;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user is the barber for this review
    if (review.barber.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    review.isVisible = isVisible;
    await review.save();

    res.json({
      message: 'Review visibility updated successfully',
      review
    });
  } catch (error) {
    console.error('Update review visibility error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;