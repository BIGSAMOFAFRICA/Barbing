const express = require('express');
const Service = require('../models/Service');

const router = express.Router();

// Get all services
router.get('/', async (req, res) => {
  try {
    let services = await Service.find({ isActive: true });
    
    // If no services exist, seed them automatically
    if (services.length === 0) {
      await seedServices();
      services = await Service.find({ isActive: true });
    }
    
    res.json(services);
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Seed services function
async function seedServices() {
  try {
    const services = [
      {
        name: 'Premium Haircut',
        description: 'Professional haircut with consultation, precision cutting, and styling',
        price: 3500, // Nigerian Naira
        duration: 45,
        icon: 'fas fa-cut',
        features: [
          'Consultation & styling advice',
          'Precision cut & styling',
          'Hot towel finish',
          'Hair wash included'
        ]
      },
      {
        name: 'Beard Trim & Shape',
        description: 'Expert beard trimming and shaping with premium grooming products',
        price: 2500,
        duration: 30,
        icon: 'fas fa-user-tie',
        features: [
          'Beard shaping & trimming',
          'Mustache grooming',
          'Beard oil application',
          'Face cleansing'
        ]
      },
      {
        name: 'Home Service',
        description: 'Complete barber service at your location with professional equipment',
        price: 6000,
        duration: 60,
        icon: 'fas fa-home',
        features: [
          'Service at your location',
          'Full haircut service',
          'Professional equipment',
          'Travel included'
        ]
      }
    ];

    await Service.insertMany(services);
    console.log('Services seeded successfully');
  } catch (error) {
    console.error('Error seeding services:', error);
  }
}

// Manual seed endpoint (for development)
router.post('/seed', async (req, res) => {
  try {
    // Clear existing services
    await Service.deleteMany({});
    
    await seedServices();
    const services = await Service.find({ isActive: true });
    
    res.status(201).json({
      message: 'Services seeded successfully',
      services
    });
  } catch (error) {
    console.error('Seed services error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;