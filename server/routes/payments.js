const express = require('express');
const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');

const router = express.Router();

// Get barber earnings and payment history
router.get('/barber/earnings', auth, async (req, res) => {
  try {
    if (req.user.role !== 'barber') {
      return res.status(403).json({ message: 'Access denied. Barber role required.' });
    }

    const { startDate, endDate, status = 'completed' } = req.query;

    // Build query
    const query = { barber: req.user.userId };
    if (status) query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Get payments
    const payments = await Payment.find(query)
      .populate('booking', 'service appointmentDate appointmentTime')
      .populate('client', 'name profilePicture')
      .sort({ createdAt: -1 });

    // Calculate totals
    const totals = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: '$barberEarnings' },
          totalTips: { $sum: '$tipAmount' },
          totalServiceAmount: { $sum: '$serviceAmount' },
          totalPlatformFees: { $sum: '$platformFee' },
          totalTransactions: { $sum: 1 }
        }
      }
    ]);

    // Get monthly earnings for chart
    const monthlyEarnings = await Payment.aggregate([
      { $match: { barber: new mongoose.Types.ObjectId(req.user.userId), status: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          earnings: { $sum: '$barberEarnings' },
          tips: { $sum: '$tipAmount' },
          transactions: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      payments,
      totals: totals[0] || {
        totalEarnings: 0,
        totalTips: 0,
        totalServiceAmount: 0,
        totalPlatformFees: 0,
        totalTransactions: 0
      },
      monthlyEarnings
    });
  } catch (error) {
    console.error('Get barber earnings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get client payment history
router.get('/client/history', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ client: req.user.userId })
      .populate('booking', 'service appointmentDate appointmentTime status')
      .populate('barber', 'name profilePicture')
      .sort({ createdAt: -1 });

    const totals = await Payment.aggregate([
      { $match: { client: new mongoose.Types.ObjectId(req.user.userId) } },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$totalAmount' },
          totalTips: { $sum: '$tipAmount' },
          totalTransactions: { $sum: 1 }
        }
      }
    ]);

    res.json({
      payments,
      totals: totals[0] || {
        totalSpent: 0,
        totalTips: 0,
        totalTransactions: 0
      }
    });
  } catch (error) {
    console.error('Get client payment history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Process payment (for future integration with payment gateways)
router.post('/process', auth, async (req, res) => {
  try {
    const { bookingId, paymentMethod, tipAmount = 0 } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.client.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'Booking must be completed to process payment' });
    }

    // Check if payment already exists
    let payment = await Payment.findOne({ booking: bookingId });
    if (payment && payment.status === 'completed') {
      return res.status(400).json({ message: 'Payment already processed' });
    }

    const totalServiceAmount = booking.service.price;
    const totalAmount = totalServiceAmount + tipAmount;
    const platformFee = Math.round(totalAmount * 0.05); // 5% platform fee
    const barberEarnings = totalAmount - platformFee;

    if (!payment) {
      payment = new Payment({
        booking: bookingId,
        client: req.user.userId,
        barber: booking.barber,
        serviceAmount: totalServiceAmount,
        tipAmount,
        totalAmount,
        platformFee,
        barberEarnings,
        paymentMethod,
        status: 'processing'
      });
    } else {
      payment.tipAmount = tipAmount;
      payment.totalAmount = totalAmount;
      payment.platformFee = platformFee;
      payment.barberEarnings = barberEarnings;
      payment.paymentMethod = paymentMethod;
      payment.status = 'processing';
    }

    await payment.save();

    // Simulate payment processing (in real app, integrate with payment gateway)
    setTimeout(async () => {
      try {
        payment.status = 'completed';
        payment.paidAt = new Date();
        await payment.save();

        // Update booking payment status
        booking.paymentStatus = 'paid';
        await booking.save();
      } catch (error) {
        console.error('Payment processing error:', error);
      }
    }, 2000);

    res.json({
      message: 'Payment processing initiated',
      payment,
      transactionId: payment.transactionId
    });
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ message: 'Server error during payment processing' });
  }
});

// Get payment details
router.get('/:paymentId', auth, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId)
      .populate('booking', 'service appointmentDate appointmentTime')
      .populate('client', 'name email profilePicture')
      .populate('barber', 'name email profilePicture');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Check access permissions
    if (payment.client._id.toString() !== req.user.userId && 
        payment.barber._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Get payment details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;