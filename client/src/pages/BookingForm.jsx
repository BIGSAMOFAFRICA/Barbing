import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import MapComponent from '../components/MapComponent.jsx';
import WeatherWidget from '../components/WeatherWidget.jsx';
import { geocodeAddress, getDefaultCoordinates, getCurrentLocation } from '../utils/geocoding.js';
import axios from 'axios';
import toast from 'react-hot-toast';
import { format, addDays } from 'date-fns';

const BookingForm = () => {
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    serviceId: '',
    appointmentDate: '',
    appointmentTime: '',
    clientAddress: {
      street: '',
      city: 'Lagos',
      state: 'Lagos',
      coordinates: {
        lat: 6.5244,
        lng: 3.3792
      }
    },
    notes: ''
  });
  const [selectedService, setSelectedService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const navigate = useNavigate();

  // Generate time slots
  const timeSlots = [
    '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM'
  ];

  // Generate next 30 days for date selection
  const availableDates = Array.from({ length: 30 }, (_, i) => {
    const date = addDays(new Date(), i + 1);
    return {
      value: format(date, 'yyyy-MM-dd'),
      label: format(date, 'EEEE, MMM dd, yyyy')
    };
  });

  useEffect(() => {
    fetchServices();
    // Try to get user's current location for better default
    getCurrentLocation().then(location => {
      if (location) {
        setFormData(prev => ({
          ...prev,
          clientAddress: {
            ...prev.clientAddress,
            coordinates: location
          }
        }));
      }
    });
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('/api/services');
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setFormData(prev => ({
      ...prev,
      serviceId: service._id
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        clientAddress: {
          ...prev.clientAddress,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleAddressChange = async (e) => {
    const street = e.target.value;
    setFormData(prev => ({
      ...prev,
      clientAddress: {
        ...prev.clientAddress,
        street
      }
    }));

    // Perform geocoding when address is substantial
    if (street.length > 5) {
      setGeocoding(true);
      
      try {
        const result = await geocodeAddress(
          street, 
          formData.clientAddress.city, 
          formData.clientAddress.state
        );
        
        if (result) {
          setFormData(prev => ({
            ...prev,
            clientAddress: {
              ...prev.clientAddress,
              coordinates: {
                lat: result.lat,
                lng: result.lng
              }
            }
          }));
          toast.success('Location found on map!');
        } else {
          // Use default coordinates for the city/state
          const defaultCoords = getDefaultCoordinates(
            formData.clientAddress.city, 
            formData.clientAddress.state
          );
          setFormData(prev => ({
            ...prev,
            clientAddress: {
              ...prev.clientAddress,
              coordinates: defaultCoords
            }
          }));
          toast.info('Using approximate location for your city');
        }
      } catch (error) {
        console.error('Geocoding error:', error);
        toast.error('Could not locate address on map');
      } finally {
        setGeocoding(false);
      }
    }
  };

  const handleCityStateChange = async (e) => {
    const { name, value } = e.target;
    const addressField = name.split('.')[1];
    
    setFormData(prev => ({
      ...prev,
      clientAddress: {
        ...prev.clientAddress,
        [addressField]: value
      }
    }));

    // Update coordinates when city or state changes
    if (addressField === 'city' || addressField === 'state') {
      const newCity = addressField === 'city' ? value : formData.clientAddress.city;
      const newState = addressField === 'state' ? value : formData.clientAddress.state;
      
      const defaultCoords = getDefaultCoordinates(newCity, newState);
      setFormData(prev => ({
        ...prev,
        clientAddress: {
          ...prev.clientAddress,
          coordinates: defaultCoords
        }
      }));

      // If there's a street address, try to geocode the full address
      if (formData.clientAddress.street.length > 5) {
        setGeocoding(true);
        try {
          const result = await geocodeAddress(
            formData.clientAddress.street, 
            newCity, 
            newState
          );
          
          if (result) {
            setFormData(prev => ({
              ...prev,
              clientAddress: {
                ...prev.clientAddress,
                coordinates: {
                  lat: result.lat,
                  lng: result.lng
                }
              }
            }));
          }
        } catch (error) {
          console.error('Geocoding error:', error);
        } finally {
          setGeocoding(false);
        }
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedService) {
      toast.error('Please select a service');
      return;
    }

    // Validate address for home service
    if (selectedService.name === 'Home Service') {
      if (!formData.clientAddress.street.trim()) {
        toast.error('Please enter your street address for home service');
        return;
      }
      if (!formData.clientAddress.city.trim()) {
        toast.error('Please enter your city for home service');
        return;
      }
    }

    setSubmitting(true);

    try {
      const bookingData = {
        service: {
          name: selectedService.name,
          price: selectedService.price,
          duration: selectedService.duration
        },
        appointmentDate: formData.appointmentDate,
        appointmentTime: formData.appointmentTime,
        // Only include address for home service
        ...(selectedService.name === 'Home Service' && {
          clientAddress: formData.clientAddress
        }),
        notes: formData.notes
      };

      const response = await axios.post('/api/bookings', bookingData);
      
      toast.success('Booking created successfully! WhatsApp confirmation sent to barber.');
      navigate('/client');
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.message || 'Failed to create booking');
    } finally {
      setSubmitting(false);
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Book Your Appointment
            </h1>
            <p className="text-gray-300 text-lg">
              Select your service and preferred time
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Service Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-barber-charcoal rounded-lg p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Choose Your Service</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {services.map((service) => (
                  <div
                    key={service._id}
                    onClick={() => handleServiceSelect(service)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 ${
                      selectedService?._id === service._id
                        ? 'border-barber-gold bg-barber-gold/10'
                        : 'border-gray-600 hover:border-barber-gold/50'
                    }`}
                  >
                    <div className="text-center">
                      <i className={`${service.icon} text-barber-gold text-2xl mb-2`}></i>
                      <h3 className="text-lg font-bold text-white mb-2">{service.name}</h3>
                      <p className="text-gray-300 text-sm mb-3">{service.description}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-barber-gold font-bold">
                          ₦{service.price.toLocaleString()}
                        </span>
                        <span className="text-gray-400 text-sm">{service.duration} min</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Date and Time Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-barber-charcoal rounded-lg p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Select Date & Time</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Preferred Date
                  </label>
                  <select
                    name="appointmentDate"
                    value={formData.appointmentDate}
                    onChange={handleChange}
                    required
                    className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                  >
                    <option value="">Select a date...</option>
                    {availableDates.map((date) => (
                      <option key={date.value} value={date.value}>
                        {date.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Preferred Time
                  </label>
                  <select
                    name="appointmentTime"
                    value={formData.appointmentTime}
                    onChange={handleChange}
                    required
                    className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                  >
                    <option value="">Select a time...</option>
                    {timeSlots.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>

            {/* Address Section - Only show for Home Service */}
            {selectedService?.name === 'Home Service' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-barber-charcoal rounded-lg p-6"
              >
                <h2 className="text-xl font-bold text-white mb-6">
                  <i className="fas fa-home text-barber-gold mr-2"></i>
                  Your Home Address
                </h2>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
                  <div className="flex items-center mb-2">
                    <i className="fas fa-info-circle text-blue-400 mr-2"></i>
                    <h3 className="text-blue-300 font-medium">Home Service Selected</h3>
                  </div>
                  <p className="text-gray-300 text-sm">
                    Our barber will come to your location. Please provide your accurate address for the service.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Street Address
                      </label>
                      <button
                        type="button"
                        onClick={async () => {
                          setGeocoding(true);
                          const location = await getCurrentLocation();
                          if (location) {
                            setFormData(prev => ({
                              ...prev,
                              clientAddress: {
                                ...prev.clientAddress,
                                coordinates: location
                              }
                            }));
                            toast.success('Current location detected!');
                          } else {
                            toast.error('Could not get your current location');
                          }
                          setGeocoding(false);
                        }}
                        className="text-xs text-barber-gold hover:text-yellow-400 transition-colors duration-200"
                      >
                        <i className="fas fa-location-arrow mr-1"></i>
                        Use Current Location
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        name="address.street"
                        value={formData.clientAddress.street}
                        onChange={handleAddressChange}
                        required
                        className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus pr-10"
                        placeholder="Enter your street address (e.g., 123 IITA, MONIYA RD)"
                      />
                      {geocoding && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <div className="spinner w-5 h-5"></div>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Enter a detailed address for accurate location mapping
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        name="address.city"
                        value={formData.clientAddress.city}
                        onChange={handleCityStateChange}
                        required
                        className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                        placeholder="e.g., Lagos, Ibadan, Oyo"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        State
                      </label>
                      <select
                        name="address.state"
                        value={formData.clientAddress.state}
                        onChange={handleCityStateChange}
                        required
                        className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                      >
                        <option value="Lagos">Lagos</option>
                        <option value="Abuja">Abuja (FCT)</option>
                        <option value="Kano">Kano</option>
                        <option value="Rivers">Rivers</option>
                        <option value="Oyo">Oyo</option>
                        <option value="Kaduna">Kaduna</option>
                        <option value="Ogun">Ogun</option>
                        <option value="Delta">Delta</option>
                        <option value="Anambra">Anambra</option>
                        <option value="Plateau">Plateau</option>
                      </select>
                    </div>
                  </div>

                  {/* Map Preview */}
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Location Preview
                      {geocoding && <span className="text-barber-gold ml-2">(Locating...)</span>}
                    </label>
                    <div className="relative">
                      <MapComponent
                        coordinates={formData.clientAddress.coordinates}
                        address={`${formData.clientAddress.street}, ${formData.clientAddress.city}, ${formData.clientAddress.state}`}
                        height="300px"
                        zoom={formData.clientAddress.street ? 16 : 12}
                      />
                      {!formData.clientAddress.street && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                          <p className="text-white text-center">
                            <i className="fas fa-map-marker-alt text-barber-gold text-2xl mb-2 block"></i>
                            Enter your address to see location on map
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3 mt-2">
                      <p className="text-xs text-gray-300">
                        <i className="fas fa-map-marker-alt text-barber-gold mr-2"></i>
                        <span className="font-medium">Service Location:</span>
                      </p>
                      <p className="text-sm text-white mt-1">
                        {formData.clientAddress.street ? (
                          `${formData.clientAddress.street}, ${formData.clientAddress.city}, ${formData.clientAddress.state}`
                        ) : (
                          `${formData.clientAddress.city}, ${formData.clientAddress.state} (Enter street address for exact location)`
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Weather Widget for Home Service */}
                  <div className="mt-4">
                    <WeatherWidget
                      coordinates={formData.clientAddress.coordinates}
                      city={formData.clientAddress.city}
                      state={formData.clientAddress.state}
                      appointmentDate={formData.appointmentDate}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Service Location Info for In-Shop Services */}
            {selectedService && selectedService.name !== 'Home Service' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="bg-barber-charcoal rounded-lg p-6"
              >
                <h2 className="text-xl font-bold text-white mb-6">
                  <i className="fas fa-store text-barber-gold mr-2"></i>
                  Service Location
                </h2>
                <div className="bg-barber-gold/10 border border-barber-gold/30 rounded-lg p-6 text-center">
                  <i className="fas fa-store text-barber-gold text-3xl mb-4"></i>
                  <h3 className="text-xl font-bold text-white mb-2">Visit Our Salon</h3>
                  <p className="text-gray-300 mb-4">
                    Your {selectedService.name} service will be provided at our professional salon.
                  </p>
                  <div className="text-sm text-gray-400">
                    <p><i className="fas fa-map-marker-alt text-barber-gold mr-2"></i>123 Barber Street, Lagos, Nigeria</p>
                    <p><i className="fas fa-clock text-barber-gold mr-2"></i>Open: 9:00 AM - 7:00 PM (Mon-Sat)</p>
                    <p><i className="fas fa-phone text-barber-gold mr-2"></i>+234 123 456 7890</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Additional Notes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-barber-charcoal rounded-lg p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Additional Notes (Optional)</h2>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="4"
                className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                placeholder="Any special requests or notes for your barber..."
              />
            </motion.div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="text-center"
            >
              <button
                type="submit"
                disabled={submitting || !selectedService}
                className="btn-primary text-lg px-12 py-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center justify-center">
                    <div className="spinner mr-2"></div>
                    Creating Booking...
                  </div>
                ) : (
                  'Book Appointment'
                )}
              </button>
              
              {selectedService && (
                <p className="text-gray-300 mt-4">
                  Total: <span className="text-barber-gold font-bold text-xl">
                    ₦{selectedService.price.toLocaleString()}
                  </span>
                </p>
              )}
            </motion.div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;