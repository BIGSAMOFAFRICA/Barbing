import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import MapComponent from '../components/MapComponent.jsx';
import ReviewModal from '../components/ReviewModal.jsx';
import WeatherWidget from '../components/WeatherWidget.jsx';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const ClientDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, servicesRes] = await Promise.all([
        axios.get('/api/bookings/client'),
        axios.get('/api/services')
      ]);
      
      setBookings(bookingsRes.data);
      setServices(servicesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCompletion = async (bookingId) => {
    try {
      const response = await axios.put(`/api/bookings/${bookingId}/verify`);
      
      // Update the booking in state
      setBookings(prev => prev.map(booking => 
        booking._id === bookingId 
          ? { ...booking, clientVerified: true, clientVerifiedAt: new Date() }
          : booking
      ));
      
      toast.success('Service completion verified! You can now submit a review.');
    } catch (error) {
      console.error('Error verifying completion:', error);
      toast.error(error.response?.data?.message || 'Failed to verify completion');
    }
  };

  const handleOpenReviewModal = (booking) => {
    setSelectedBooking(booking);
    setShowReviewModal(true);
  };

  const handleReviewSubmitted = (reviewData) => {
    // Update the booking in state
    setBookings(prev => prev.map(booking => 
      booking._id === selectedBooking._id 
        ? { ...booking, reviewStatus: 'submitted', paymentStatus: 'released' }
        : booking
    ));
    
    // Refresh data to get updated information
    fetchData();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-400 bg-yellow-400/20';
      case 'confirmed': return 'text-blue-400 bg-blue-400/20';
      case 'in-progress': return 'text-purple-400 bg-purple-400/20';
      case 'completed': return 'text-green-400 bg-green-400/20';
      case 'cancelled': return 'text-red-400 bg-red-400/20';
      case 'verified': return 'text-emerald-400 bg-emerald-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-400 bg-yellow-400/20';
      case 'escrow': return 'text-blue-400 bg-blue-400/20';
      case 'paid': return 'text-purple-400 bg-purple-400/20';
      case 'released': return 'text-green-400 bg-green-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-barber-dark">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-barber-dark">
      <Navbar />
      
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Welcome to Your Dashboard
            </h1>
            <p className="text-gray-300 text-lg">
              Manage your appointments and book new services
            </p>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid md:grid-cols-4 gap-6 mb-12"
          >
            <Link
              to="/book"
              className="bg-barber-gold text-black p-6 rounded-lg hover:bg-yellow-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <div className="flex items-center">
                <i className="fas fa-plus text-2xl mr-4"></i>
                <div>
                  <h3 className="text-xl font-bold">Book Appointment</h3>
                  <p className="text-sm opacity-80">Schedule your next visit</p>
                </div>
              </div>
            </Link>

            <div className="bg-barber-charcoal p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-calendar text-barber-gold text-2xl mr-4"></i>
                <div>
                  <h3 className="text-xl font-bold text-white">Total Bookings</h3>
                  <p className="text-2xl font-bold text-barber-gold">{bookings.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-barber-charcoal p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-clock text-barber-gold text-2xl mr-4"></i>
                <div>
                  <h3 className="text-xl font-bold text-white">Upcoming</h3>
                  <p className="text-2xl font-bold text-barber-gold">
                    {bookings.filter(b => ['pending', 'confirmed', 'in-progress'].includes(b.status)).length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-barber-charcoal p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-star text-barber-gold text-2xl mr-4"></i>
                <div>
                  <h3 className="text-xl font-bold text-white">Reviews</h3>
                  <p className="text-2xl font-bold text-barber-gold">
                    {bookings.filter(b => b.reviewStatus === 'submitted').length}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Services Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Our Services</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {services.map((service) => (
                <div
                  key={service._id}
                  className="bg-barber-charcoal rounded-lg p-6 hover:bg-black/60 transition-all duration-300 card-hover"
                >
                  <div className="text-barber-gold text-3xl mb-4">
                    <i className={service.icon}></i>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{service.name}</h3>
                  <p className="text-gray-300 mb-4">{service.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-barber-gold font-bold text-lg">
                      ₦{service.price.toLocaleString()}
                    </span>
                    <span className="text-gray-400">{service.duration} min</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Bookings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Your Bookings</h2>
            
            {bookings.length === 0 ? (
              <div className="bg-barber-charcoal rounded-lg p-8 text-center">
                <i className="fas fa-calendar-times text-4xl text-gray-400 mb-4"></i>
                <h3 className="text-xl font-bold text-white mb-2">No bookings yet</h3>
                <p className="text-gray-300 mb-6">Ready to book your first appointment?</p>
                <Link to="/book" className="btn-primary">
                  Book Now
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="bg-barber-charcoal rounded-lg p-6 hover:bg-black/60 transition-all duration-300"
                  >
                    <div className="grid md:grid-cols-5 gap-4 items-center">
                      <div>
                        <h3 className="text-lg font-bold text-white">{booking.service.name}</h3>
                        <p className="text-gray-300">₦{booking.service.price.toLocaleString()}</p>
                        <p className="text-sm text-gray-400">Barber: {booking.barber?.name}</p>
                      </div>
                      
                      <div>
                        <p className="text-white font-medium">
                          {format(new Date(booking.appointmentDate), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-gray-300">{booking.appointmentTime}</p>
                      </div>
                      
                      <div className="space-y-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                        <div>
                          <span className={`px-2 py-1 rounded text-xs ${getPaymentStatusColor(booking.paymentStatus)}`}>
                            Payment: {booking.paymentStatus}
                          </span>
                        </div>
                      </div>
                      
                      <div>
                        {booking.service.name === 'Home Service' && booking.clientAddress ? (
                          <div className="space-y-3">
                            <div className="text-xs text-gray-400 mb-1">Service Location:</div>
                            <MapComponent
                              coordinates={booking.clientAddress.coordinates}
                              address={`${booking.clientAddress.street}, ${booking.clientAddress.city}, ${booking.clientAddress.state}`}
                              height="120px"
                              zoom={15}
                            />
                            <div className="text-xs text-gray-400">
                              📍 {booking.clientAddress.street}, {booking.clientAddress.city}
                            </div>
                            
                            {/* Weather Widget for Home Service */}
                            <WeatherWidget
                              coordinates={booking.clientAddress.coordinates}
                              city={booking.clientAddress.city}
                              state={booking.clientAddress.state}
                              appointmentDate={booking.appointmentDate}
                              compact={true}
                            />
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <i className="fas fa-store text-barber-gold text-2xl mb-2"></i>
                            <p className="text-sm text-gray-400">In-shop service</p>
                            <p className="text-xs text-gray-500">Visit our salon</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-3">
                        {/* Service Status Indicator */}
                        <div className="text-center">
                          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                            <i className={`fas ${booking.status === 'completed' ? 'fa-check-circle' : booking.status === 'in-progress' ? 'fa-clock' : 'fa-hourglass-half'} mr-2`}></i>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </div>
                        </div>

                        {/* Payment Status */}
                        <div className="text-center">
                          <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${getPaymentStatusColor(booking.paymentStatus)}`}>
                            <i className={`fas ${booking.paymentStatus === 'released' ? 'fa-money-bill-wave' : 'fa-lock'} mr-1`}></i>
                            {booking.paymentStatus === 'released' ? 'Payment Released' : 'Funds Secured'}
                          </span>
                        </div>

                        {/* Debug Info - Remove after testing */}
                        <div className="text-xs text-gray-500 text-center">
                          Status: {booking.status} | Verified: {booking.clientVerified ? 'Yes' : 'No'} | Review: {booking.reviewStatus || 'none'}
                        </div>

                        {/* Escrow Action Buttons */}
                        {booking.status === 'completed' && !booking.clientVerified && (
                          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                            <div className="text-center mb-2">
                              <i className="fas fa-exclamation-triangle text-yellow-400 text-lg"></i>
                              <p className="text-yellow-300 text-sm font-medium">Service Completed</p>
                              <p className="text-gray-400 text-xs">Please verify to release payment</p>
                            </div>
                            <button
                              onClick={() => handleVerifyCompletion(booking._id)}
                              className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105"
                            >
                              <i className="fas fa-shield-check mr-2"></i>
                              Approve & Verify Work
                            </button>
                          </div>
                        )}
                        
                        {/* Review & Release Payment */}
                        {booking.clientVerified && booking.reviewStatus === 'pending' && (
                          <div className="bg-barber-gold/10 border border-barber-gold/30 rounded-lg p-3">
                            <div className="text-center mb-2">
                              <i className="fas fa-star text-barber-gold text-lg"></i>
                              <p className="text-barber-gold text-sm font-medium">Work Approved!</p>
                              <p className="text-gray-400 text-xs">Rate & release payment</p>
                            </div>
                            <button
                              onClick={() => handleOpenReviewModal(booking)}
                              className="w-full bg-barber-gold hover:bg-yellow-400 text-black px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 transform hover:scale-105"
                            >
                              <i className="fas fa-star mr-2"></i>
                              Rate & Release Payment
                            </button>
                          </div>
                        )}
                        
                        {/* Payment Released Status */}
                        {booking.reviewStatus === 'submitted' && (
                          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-center">
                            <i className="fas fa-check-circle text-green-400 text-lg mb-1"></i>
                            <p className="text-green-400 text-sm font-medium">Payment Released</p>
                            <p className="text-gray-400 text-xs">Transaction completed</p>
                          </div>
                        )}
                        
                        {/* Verification Badge */}
                        {booking.clientVerified && (
                          <div className="text-center">
                            <span className="inline-flex items-center text-emerald-400 text-xs bg-emerald-400/10 px-2 py-1 rounded-full">
                              <i className="fas fa-shield-check mr-1"></i>
                              Client Verified
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Review Modal */}
      <ReviewModal
        booking={selectedBooking}
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onReviewSubmitted={handleReviewSubmitted}
      />
    </div>
  );
};

export default ClientDashboard;