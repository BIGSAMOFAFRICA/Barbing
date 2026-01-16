import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [formData, setFormData] = useState({
    service: '',
    date: '',
    time: '',
    name: '',
    phone: ''
  });

  useEffect(() => {
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, date: today }));
  }, []);

  const services = [
    {
      name: 'Premium Haircut',
      price: '₦3,500',
      duration: '45 minutes',
      icon: 'fas fa-cut',
      features: [
        'Consultation & styling advice',
        'Precision cut & styling',
        'Hot towel finish'
      ]
    },
    {
      name: 'Beard Trim & Shape',
      price: '₦2,000',
      duration: '30 minutes',
      icon: 'fas fa-user-tie',
      features: [
        'Beard shaping & trimming',
        'Mustache grooming',
        'Beard oil application'
      ]
    },
    {
      name: 'Home Service',
      price: '₦5,000',
      duration: '60 minutes',
      icon: 'fas fa-home',
      features: [
        'At your location',
        'Full haircut service',
        'Professional equipment'
      ]
    }
  ];

  const timeSlots = [
    '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM'
  ];

  const toggleMobileMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const selectService = (service) => {
    setSelectedService(service.name);
    setFormData(prev => ({ 
      ...prev, 
      service: `${service.name} - ${service.price} - ${service.duration}` 
    }));
    
    // Scroll to booking section
    document.getElementById('booking')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.service || !formData.date || !formData.time || !formData.name || !formData.phone) {
      alert('Please fill in all fields');
      return;
    }

    // Format date for better readability
    const formattedDate = new Date(formData.date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Create WhatsApp message
    const message = `🔥 NEW BOOKING REQUEST 🔥

📋 Service: ${formData.service}
📅 Date: ${formattedDate}
⏰ Time: ${formData.time}
👤 Name: ${formData.name}
📞 Phone: ${formData.phone}

Hi! I'd like to book an appointment at Elite Barber Studio. Please confirm if this time slot is available. Thank you!`;

    // Create WhatsApp URL
    const whatsappUrl = `https://wa.me/2348084131270?text=${encodeURIComponent(message)}`;
    
    // Show confirmation and open WhatsApp
    alert('Your booking request will be sent via WhatsApp!');
    window.open(whatsappUrl, '_blank');
    
    // Reset form
    setFormData({
      service: '',
      date: new Date().toISOString().split('T')[0],
      time: '',
      name: '',
      phone: ''
    });
    setSelectedService('');
  };

  return (
    <div className="min-h-screen bg-barber-dark text-white">
      {/* Navigation */}
      <nav className="bg-black/90 backdrop-blur-sm fixed w-full z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="text-2xl font-bold text-barber-gold">
              Elite Barber Studio
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#home" className="hover:text-barber-gold transition-colors duration-300">Home</a>
              <a href="#services" className="hover:text-barber-gold transition-colors duration-300">Services</a>
              <a href="#how-it-works" className="hover:text-barber-gold transition-colors duration-300">How It Works</a>
              <a href="#booking" className="hover:text-barber-gold transition-colors duration-300">Book Now</a>
              <Link to="/role-selection" className="bg-barber-gold text-black px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors duration-300">
                Get Started
              </Link>
            </div>
            <button className="md:hidden text-barber-gold" onClick={toggleMobileMenu}>
              <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-black/95">
            <div className="px-4 py-4 space-y-4">
              <a href="#home" className="block hover:text-barber-gold transition-colors duration-300" onClick={toggleMobileMenu}>Home</a>
              <a href="#services" className="block hover:text-barber-gold transition-colors duration-300" onClick={toggleMobileMenu}>Services</a>
              <a href="#how-it-works" className="block hover:text-barber-gold transition-colors duration-300" onClick={toggleMobileMenu}>How It Works</a>
              <a href="#booking" className="block hover:text-barber-gold transition-colors duration-300" onClick={toggleMobileMenu}>Book Now</a>
              <Link to="/role-selection" className="block bg-barber-gold text-black px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors duration-300 text-center" onClick={toggleMobileMenu}>
                Get Started
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')"
        }}>
          <div className="absolute inset-0 bg-black/60"></div>
        </div>
        
        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight text-white"
            >
              Book Your Haircut
              <span className="text-barber-gold block">Before You Arrive</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-gray-200 mb-8 max-w-2xl mx-auto leading-relaxed"
            >
              Skip the wait. Secure your time slot. Experience premium barbering at its finest.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center"
            >
              <a href="#booking" className="inline-block bg-barber-gold text-black px-8 py-4 rounded-lg text-lg font-semibold hover:bg-yellow-400 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                Book Appointment Now
              </a>
              <Link to="/role-selection" className="inline-block bg-transparent border-2 border-barber-gold text-barber-gold px-8 py-4 rounded-lg text-lg font-semibold hover:bg-barber-gold hover:text-black transition-all duration-300">
                Create Account
              </Link>
            </motion.div>
          </motion.div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white animate-bounce">
          <i className="fas fa-chevron-down text-2xl opacity-70"></i>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-barber-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Services</h2>
            <p className="text-gray-300 text-lg">Premium barbering services tailored to your style</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={service.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className={`bg-barber-charcoal rounded-lg p-8 hover:bg-black/60 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl cursor-pointer ${
                  selectedService === service.name ? 'ring-2 ring-barber-gold' : ''
                }`}
                onClick={() => selectService(service)}
              >
                <div className="text-barber-gold text-4xl mb-6 text-center">
                  <i className={service.icon}></i>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-center">{service.name}</h3>
                <div className="text-center mb-6">
                  <span className="text-3xl font-bold text-barber-gold">{service.price}</span>
                  <span className="text-gray-300 block">{service.duration}</span>
                </div>
                <ul className="text-gray-300 space-y-2 mb-6">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center">
                      <i className="fas fa-check text-barber-gold mr-2"></i>
                      {feature}
                    </li>
                  ))}
                </ul>
                <button className="w-full bg-barber-gold text-black py-3 rounded-lg font-semibold hover:bg-yellow-400 transition-colors duration-300">
                  Select Service
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-barber-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-300 text-lg">Simple steps to secure your appointment</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: 1,
                icon: 'fas fa-cut',
                title: 'Choose Your Service',
                description: 'Browse our premium services and select the one that fits your needs. From classic haircuts to beard trims and home services.'
              },
              {
                step: 2,
                icon: 'fas fa-calendar-alt',
                title: 'Pick Your Time',
                description: 'Select your preferred date and time slot. Fill in your contact details so we can reach you for any updates.'
              },
              {
                step: 3,
                icon: 'fab fa-whatsapp',
                title: 'Get Confirmation',
                description: 'Your booking request is sent via WhatsApp. We\'ll confirm your appointment and you\'re all set to arrive at your scheduled time.'
              }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center p-8 bg-black/30 rounded-lg hover:bg-black/50 transition-all duration-300 relative"
              >
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-barber-gold text-black w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg">
                  {item.step}
                </div>
                <div className="text-barber-gold text-5xl mb-6 mt-4">
                  <i className={item.icon}></i>
                </div>
                <h3 className="text-xl font-semibold mb-4">{item.title}</h3>
                <p className="text-gray-300 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Section */}
      <section id="booking" className="py-20 bg-gradient-to-br from-barber-charcoal to-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Book Your Appointment</h2>
            <p className="text-gray-300 text-lg">Select your service and preferred time</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="bg-barber-charcoal rounded-lg p-8 shadow-2xl"
          >
            <form onSubmit={handleBookingSubmit} className="space-y-6">
              {/* Service Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Select Service</label>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleInputChange}
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-barber-gold focus:outline-none transition-colors duration-300"
                  required
                >
                  <option value="">Choose a service...</option>
                  {services.map(service => (
                    <option key={service.name} value={`${service.name} - ${service.price} - ${service.duration}`}>
                      {service.name} - {service.price} ({service.duration})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Preferred Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-barber-gold focus:outline-none transition-colors duration-300"
                  required
                />
              </div>

              {/* Time Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Preferred Time</label>
                <select
                  name="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-barber-gold focus:outline-none transition-colors duration-300"
                  required
                >
                  <option value="">Choose a time...</option>
                  {timeSlots.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>

              {/* Customer Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-barber-gold focus:outline-none transition-colors duration-300"
                    placeholder="Enter your name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-barber-gold focus:outline-none transition-colors duration-300"
                    placeholder="Enter your phone"
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-barber-gold text-black py-4 rounded-lg text-lg font-semibold hover:bg-yellow-400 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Book Appointment via WhatsApp
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                Want to create an account for better experience?{' '}
                <Link to="/role-selection" className="text-barber-gold hover:text-yellow-400 transition-colors duration-300">
                  Sign up here
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Book Online Section */}
      <section className="py-20 bg-barber-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Book Online?</h2>
            <p className="text-gray-300 text-lg">Experience the convenience of modern barbering</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: 'fas fa-clock',
                title: 'No Waiting Time',
                description: 'Walk in at your scheduled time. No more sitting around waiting for your turn. Your time is valuable.'
              },
              {
                icon: 'fas fa-calendar-check',
                title: 'Guaranteed Time Slot',
                description: 'Your appointment is secured and confirmed. Plan your day with complete confidence.'
              },
              {
                icon: 'fas fa-mobile-alt',
                title: 'Ultimate Convenience',
                description: 'Book anytime, anywhere from your phone. Simple, fast, and completely hassle-free.'
              }
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center p-6 bg-barber-charcoal/50 rounded-lg hover:bg-barber-charcoal transition-all duration-300 transform hover:scale-105"
              >
                <div className="text-barber-gold text-4xl mb-4">
                  <i className={item.icon}></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-gray-300">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-barber-gold mb-4">Elite Barber Studio</h3>
              <p className="text-gray-300 mb-4">Premium barbering services with modern convenience. Book online and skip the wait.</p>
              <a href="https://wa.me/2348084131270" target="_blank" rel="noopener noreferrer" className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-300">
                <i className="fab fa-whatsapp mr-2"></i>
                Contact via WhatsApp
              </a>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-barber-gold">Business Hours</h4>
              <div className="text-gray-300 space-y-2">
                <p className="flex justify-between">
                  <span>Monday - Friday:</span>
                  <span>9:00 AM - 7:00 PM</span>
                </p>
                <p className="flex justify-between">
                  <span>Saturday:</span>
                  <span>8:00 AM - 6:00 PM</span>
                </p>
                <p className="flex justify-between">
                  <span>Sunday:</span>
                  <span>10:00 AM - 4:00 PM</span>
                </p>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-barber-gold">Location</h4>
              <div className="text-gray-300 space-y-2">
                <p className="flex items-start">
                  <i className="fas fa-map-marker-alt text-barber-gold mr-2 mt-1"></i>
                  <span>123 Main Street<br />Downtown District<br />City, State 12345</span>
                </p>
                <p className="flex items-center">
                  <i className="fas fa-phone text-barber-gold mr-2"></i>
                  <span className="text-barber-gold">(555) 123-4567</span>
                </p>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-barber-gold">Quick Links</h4>
              <div className="text-gray-300 space-y-2">
                <a href="#home" className="block hover:text-barber-gold transition-colors duration-300">Home</a>
                <a href="#services" className="block hover:text-barber-gold transition-colors duration-300">Our Services</a>
                <a href="#booking" className="block hover:text-barber-gold transition-colors duration-300">Book Appointment</a>
                <Link to="/role-selection" className="block hover:text-barber-gold transition-colors duration-300">Create Account</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Elite Barber Studio. All rights reserved. | Designed for modern convenience.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;