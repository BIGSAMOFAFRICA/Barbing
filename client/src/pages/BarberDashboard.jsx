import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import MapComponent from '../components/MapComponent.jsx';
import WeatherWidget from '../components/WeatherWidget.jsx';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const BarberDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    totalEarnings: 0
  });
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, statsRes] = await Promise.all([
        axios.get('/api/bookings/barber'),
        axios.get('/api/bookings/stats')
      ]);
      
      setBookings(bookingsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, newStatus) => {
    setUpdatingStatus(bookingId);
    
    try {
      const response = await axios.put(`/api/bookings/${bookingId}/status`, {
        status: newStatus
      });
      
      // Update the booking in the local state
      setBookings(prev => prev.map(booking => 
        booking._id === bookingId 
          ? { ...booking, status: newStatus }
          : booking
      ));
      
      // Refresh stats
      const statsRes = await axios.get('/api/bookings/stats');
      setStats(statsRes.data);
      
      toast.success('Booking status updated successfully');
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast.error('Failed to update booking status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-400 bg-yellow-400/20';
      case 'confirmed': return 'text-blue-400 bg-blue-400/20';
      case 'completed': return 'text-green-400 bg-green-400/20';
      case 'cancelled': return 'text-red-400 bg-red-400/20';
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

  const getStatusOptions = (currentStatus) => {
    const allStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    return allStatuses.filter(status => status !== currentStatus);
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
              Barber Dashboard
            </h1>
            <p className="text-gray-300 text-lg">
              Manage your bookings and track your business performance
            </p>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid md:grid-cols-5 gap-6 mb-12"
          >
            <div className="bg-barber-charcoal p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-calendar text-barber-gold text-2xl mr-4"></i>
                <div>
                  <h3 className="text-lg font-bold text-white">Total Bookings</h3>
                  <p className="text-2xl font-bold text-barber-gold">{stats.totalBookings}</p>
                </div>
              </div>
            </div>

            <div className="bg-barber-charcoal p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-check-circle text-green-400 text-2xl mr-4"></i>
                <div>
                  <h3 className="text-lg font-bold text-white">Completed</h3>
                  <p className="text-2xl font-bold text-green-400">{stats.completedBookings}</p>
                </div>
              </div>
            </div>

            <div className="bg-barber-charcoal p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-clock text-yellow-400 text-2xl mr-4"></i>
                <div>
                  <h3 className="text-lg font-bold text-white">Pending</h3>
                  <p className="text-2xl font-bold text-yellow-400">{stats.pendingBookings}</p>
                </div>
              </div>
            </div>

            <div className="bg-barber-gold p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-naira-sign text-black text-2xl mr-4"></i>
                <div>
                  <h3 className="text-lg font-bold text-black">Total Earnings</h3>
                  <p className="text-2xl font-bold text-black">₦{stats.totalEarnings?.toLocaleString() || '0'}</p>
                </div>
              </div>
            </div>

            <div className="bg-green-600 p-6 rounded-lg">
              <div className="flex items-center">
                <i className="fas fa-gift text-white text-2xl mr-4"></i>
                <div>
                  <h3 className="text-lg font-bold text-white">Tips Received</h3>
                  <p className="text-2xl font-bold text-white">₦{stats.totalTips?.toLocaleString() || '0'}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bookings Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">All Bookings</h2>
            
            {bookings.length === 0 ? (
              <div className="bg-barber-charcoal rounded-lg p-8 text-center">
                <i className="fas fa-calendar-times text-4xl text-gray-400 mb-4"></i>
                <h3 className="text-xl font-bold text-white mb-2">No bookings yet</h3>
                <p className="text-gray-300">Bookings will appear here when clients make appointments.</p>
              </div>
            ) : (
              <div className="bg-barber-charcoal rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-black/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">
                          Client
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">
                          Service
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">
                          Date & Time
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">
                          Location & Weather
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">
                          Payment
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {bookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-black/30 transition-colors duration-200">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {booking.client?.profilePicture ? (
                                <img
                                  src={booking.client.profilePicture}
                                  alt={booking.client.name}
                                  className="w-10 h-10 rounded-full object-cover mr-3 border-2 border-barber-gold"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-barber-gold flex items-center justify-center mr-3">
                                  <i className="fas fa-user text-black"></i>
                                </div>
                              )}
                              <div>
                                <div className="text-sm font-medium text-white">
                                  {booking.client?.name}
                                </div>
                                <div className="text-sm text-gray-400">
                                  {booking.client?.phone}
                                </div>
                              </div>
                            </div>
                          </td>
                          
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-white">
                              {booking.service.name}
                            </div>
                            <div className="text-sm text-barber-gold">
                              ₦{booking.service.price.toLocaleString()}
                            </div>
                          </td>
                          
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-white">
                              {format(new Date(booking.appointmentDate), 'MMM dd, yyyy')}
                            </div>
                            <div className="text-sm text-gray-400">
                              {booking.appointmentTime}
                            </div>
                          </td>
                          
                          <td className="px-6 py-4">
                            {booking.service.name === 'Home Service' && booking.clientAddress ? (
                              <div className="space-y-2">
                                <div className="w-32 h-20 relative">
                                  <MapComponent
                                    coordinates={booking.clientAddress.coordinates}
                                    address={`${booking.clientAddress.street}, ${booking.clientAddress.city}`}
                                    height="80px"
                                    zoom={15}
                                  />
                                  <div className="text-xs text-gray-400 mt-1 truncate w-32">
                                    📍 {booking.clientAddress.city}, {booking.clientAddress.state}
                                  </div>
                                </div>
                                
                                {/* Compact Weather Widget */}
                                <div className="w-48">
                                  <WeatherWidget
                                    coordinates={booking.clientAddress.coordinates}
                                    city={booking.clientAddress.city}
                                    state={booking.clientAddress.state}
                                    appointmentDate={booking.appointmentDate}
                                    compact={true}
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="text-center py-2">
                                <i className="fas fa-store text-barber-gold text-lg mb-1"></i>
                                <div className="text-xs text-gray-400">In-shop</div>
                              </div>
                            )}
                          </td>
                          
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="space-y-1">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                              </span>
                              {booking.clientVerified && (
                                <div className="text-xs text-emerald-400">
                                  <i className="fas fa-shield-check mr-1"></i>
                                  Client Verified
                                </div>
                              )}
                            </div>
                          </td>
                          
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="space-y-1">
                              <span className={`px-2 py-1 rounded text-xs ${getPaymentStatusColor(booking.paymentStatus)}`}>
                                {booking.paymentStatus?.charAt(0).toUpperCase() + booking.paymentStatus?.slice(1) || 'Pending'}
                              </span>
                              {booking.reviewStatus === 'submitted' && (
                                <div className="text-xs text-barber-gold">
                                  <i className="fas fa-star mr-1"></i>
                                  Reviewed
                                </div>
                              )}
                            </div>
                          </td>
                          
                          <td className="px-6 py-4 whitespace-nowrap">
                            <select
                              value={booking.status}
                              onChange={(e) => updateBookingStatus(booking._id, e.target.value)}
                              disabled={updatingStatus === booking._id}
                              className="bg-black/50 border border-gray-600 rounded px-3 py-1 text-white text-sm focus:border-barber-gold focus:outline-none"
                            >
                              <option value={booking.status}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                              </option>
                              {getStatusOptions(booking.status).map(status => (
                                <option key={status} value={status}>
                                  {status.charAt(0).toUpperCase() + status.slice(1)}
                                </option>
                              ))}
                            </select>
                            
                            {updatingStatus === booking._id && (
                              <div className="inline-block ml-2">
                                <div className="spinner w-4 h-4"></div>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BarberDashboard;