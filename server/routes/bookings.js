const express = require('express');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const User = require('../models/User');
const auth = require('../middleware/auth');
const axios = require('axios');

const router = express.Router();

// Create booking
router.post('/', auth, async (req, res) => {
  try {
    const { service, appointmentDate, appointmentTime, clientAddress, barberId, notes } = req.body;

    // Find a barber (for demo, use first barber or specified barber)
    let barber;
    if (barberId) {
      barber = await User.findById(barberId);
    } else {
      barber = await User.findOne({ role: 'barber', isActive: true });
    }

    if (!barber) {
      return res.status(404).json({ message: 'No available barber found' });
    }

    // Prepare booking data
    const bookingData = {
      client: req.user.userId,
      barber: barber._id,
      service,
      appointmentDate,
      appointmentTime,
      notes
    };

    // Only add clientAddress for home service
    if (service.name === 'Home Service' && clientAddress) {
      bookingData.clientAddress = clientAddress;
    } else if (service.name !== 'Home Service') {
      // For in-shop services, use salon address
      bookingData.clientAddress = {
        street: '123 Barber Street',
        city: 'Lagos',
        state: 'Lagos',
        coordinates: {
          lat: 6.5244,
          lng: 3.3792
        }
      };
    }

    const booking = new Booking(bookingData);
    await booking.save();

    // Populate the booking with client and barber details
    const populatedBooking = await Booking.findById(booking._id)
      .populate('client', 'name email phone profilePicture')
      .populate('barber', 'name email phone');

    // Send WhatsApp notification (mock implementation)
    try {
      await sendWhatsAppNotification(populatedBooking);
      booking.whatsappSent = true;
      await booking.save();
    } catch (whatsappError) {
      console.error('WhatsApp notification failed:', whatsappError);
    }

    res.status(201).json({
      message: 'Booking created successfully',
      booking: populatedBooking
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ message: 'Server error during booking creation' });
  }
});

// Get bookings for barber dashboard
router.get('/barber', auth, async (req, res) => {
  try {
    if (req.user.role !== 'barber') {
      return res.status(403).json({ message: 'Access denied. Barber role required.' });
    }

    const bookings = await Booking.find({ barber: req.user.userId })
      .populate('client', 'name email phone profilePicture')
      .sort({ appointmentDate: -1, appointmentTime: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get barber bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get bookings for client
router.get('/client', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ client: req.user.userId })
      .populate('barber', 'name email phone profilePicture')
      .sort({ appointmentDate: -1, appointmentTime: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get client bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is the barber for this booking
    if (req.user.role !== 'barber' || booking.barber.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Validate status transition
    const validTransitions = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['in-progress', 'cancelled'],
      'in-progress': ['completed', 'cancelled'],
      'completed': ['completed'], // Allow re-setting to completed
      'cancelled': ['cancelled']
    };

    if (!validTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({ 
        message: `Cannot change status from ${booking.status} to ${status}` 
      });
    }

    booking.status = status;
    await booking.save();

    const updatedBooking = await Booking.findById(bookingId)
      .populate('client', 'name email phone profilePicture')
      .populate('barber', 'name email phone');

    res.json({
      message: 'Booking status updated successfully',
      booking: updatedBooking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Client verify completion with escrow protection
router.put('/:id/verify', auth, async (req, res) => {
  try {
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is the client for this booking
    if (req.user.role !== 'client' || booking.client.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({ 
        message: 'Booking must be marked as completed by barber before verification' 
      });
    }

    // Check if already verified
    if (booking.clientVerified) {
      return res.status(400).json({ message: 'Booking already verified' });
    }

    // ESCROW PROTECTION: Create payment record in escrow when client verifies
    const Payment = require('../models/Payment');
    let payment = await Payment.findOne({ booking: bookingId });
    
    if (!payment) {
      // Create escrow payment record
      payment = new Payment({
        booking: bookingId,
        client: req.user.userId,
        barber: booking.barber,
        serviceAmount: booking.service.price,
        tipAmount: 0,
        totalAmount: booking.service.price,
        platformFee: Math.round(booking.service.price * 0.05),
        barberEarnings: booking.service.price - Math.round(booking.service.price * 0.05),
        status: 'escrow', // Funds held in escrow
        paymentMethod: 'escrow',
        paidAt: new Date()
      });
      await payment.save();
    }

    booking.clientVerified = true;
    booking.clientVerifiedAt = new Date();
    booking.paymentStatus = 'escrow'; // Update to escrow status
    await booking.save();

    const updatedBooking = await Booking.findById(bookingId)
      .populate('client', 'name email phone profilePicture')
      .populate('barber', 'name email phone profilePicture');

    res.json({
      message: 'Service verified successfully. Funds secured in escrow. Submit review to release payment.',
      booking: updatedBooking
    });
  } catch (error) {
    console.error('Verify booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get barber dashboard stats
router.get('/stats', auth, async (req, res) => {
  try {
    if (req.user.role !== 'barber') {
      return res.status(403).json({ message: 'Access denied. Barber role required.' });
    }

    const totalBookings = await Booking.countDocuments({ barber: req.user.userId });
    const completedBookings = await Booking.countDocuments({ 
      barber: req.user.userId, 
      status: 'completed' 
    });
    const pendingBookings = await Booking.countDocuments({ 
      barber: req.user.userId, 
      status: 'pending' 
    });

    // Calculate total earnings from payment records (more accurate)
    const Payment = require('../models/Payment');
    const paymentStats = await Payment.aggregate([
      { 
        $match: { 
          barber: new mongoose.Types.ObjectId(req.user.userId),
          status: 'completed'
        } 
      },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: '$barberEarnings' },
          totalTips: { $sum: '$tipAmount' },
          totalTransactions: { $sum: 1 }
        }
      }
    ]);

    const earnings = paymentStats[0] || { totalEarnings: 0, totalTips: 0, totalTransactions: 0 };

    res.json({
      totalBookings,
      completedBookings,
      pendingBookings,
      totalEarnings: earnings.totalEarnings,
      totalTips: earnings.totalTips,
      totalTransactions: earnings.totalTransactions
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mock WhatsApp notification function
async function sendWhatsAppNotification(booking) {
  // In a real implementation, you would integrate with WhatsApp Business API
  // For now, we log the notification details
  const whatsappNumber = '2348084131270'; // Your WhatsApp Business number
  const message = `🔥 NEW BOOKING ALERT 🔥

📋 Service: ${booking.service.name}
💰 Price: ₦${booking.service.price.toLocaleString()}
📅 Date: ${new Date(booking.appointmentDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
⏰ Time: ${booking.appointmentTime}

👤 Client: ${booking.client.name}
📞 Phone: ${booking.client.phone}
${booking.clientAddress ? `📍 Location: ${booking.clientAddress.street}, ${booking.clientAddress.city}, ${booking.clientAddress.state}` : '🏪 Location: In-shop service'}

${booking.notes ? `📝 Notes: ${booking.notes}` : ''}

Please confirm this booking at your earliest convenience.`;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  
  console.log('WhatsApp notification prepared:', {
    to: whatsappNumber,
    barber: booking.barber.name,
    client: booking.client.name,
    service: booking.service.name,
    url: whatsappUrl
  });
  
  // In production, you would send this via WhatsApp Business API
  // For now, the barber can manually check their dashboard
  
  // Simulate API call delay
  return new Promise(resolve => setTimeout(resolve, 1000));
}

// Add dispute handling route
router.put('/:id/dispute', auth, async (req, res) => {
  try {
    const bookingId = req.params.id;
    const { reason } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is the client for this booking
    if (req.user.role !== 'client' || booking.client.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Only allow disputes for completed bookings that haven't been reviewed
    if (booking.status !== 'completed' || booking.reviewStatus === 'submitted') {
      return res.status(400).json({ message: 'Cannot dispute this booking' });
    }

    booking.disputeStatus = 'pending';
    booking.disputeReason = reason;
    booking.disputeDate = new Date();
    await booking.save();

    res.json({
      message: 'Dispute submitted successfully. Our team will review within 24 hours.',
      booking
    });
  } catch (error) {
    console.error('Dispute booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;