import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'client',
    address: {
      street: '',
      city: 'Lagos',
      state: 'Lagos',
      coordinates: {
        lat: 6.5244,
        lng: 3.3792
      }
    }
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const { register, isAuthenticated, isClient, isBarber } = useAuth();
  const navigate = useNavigate();
  const roleFromUrl = searchParams.get('role');

  useEffect(() => {
    if (roleFromUrl) {
      setFormData(prev => ({ ...prev, role: roleFromUrl }));
    }
  }, [roleFromUrl]);

  useEffect(() => {
    if (isAuthenticated) {
      if (isClient) {
        navigate('/client');
      } else if (isBarber) {
        navigate('/barber');
      }
    }
  }, [isAuthenticated, isClient, isBarber, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadProfileImage = async () => {
    if (!profileImage) return null;

    try {
      const formData = new FormData();
      formData.append('image', profileImage);

      const response = await axios.post('/api/upload/profile-picture-mock', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      return response.data.imageUrl;
    } catch (error) {
      console.error('Image upload failed:', error);
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      // Upload profile image first
      const profilePictureUrl = await uploadProfileImage();

      const registrationData = {
        ...formData,
        profilePicture: profilePictureUrl || ''
      };

      delete registrationData.confirmPassword;

      const result = await register(registrationData);
      
      if (result.success) {
        if (result.user.role === 'client') {
          navigate('/client');
        } else if (result.user.role === 'barber') {
          navigate('/barber');
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
    }
    
    setIsLoading(false);
  };

  if (isLoading) {
    return <LoadingSpinner text="Creating your account..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-barber-dark via-barber-charcoal to-black py-12">
      <div className="max-w-2xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-barber-charcoal rounded-lg p-8 shadow-2xl"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
            <p className="text-gray-300">
              Join as a {formData.role}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Picture Upload */}
            <div className="text-center">
              <div className="mb-4">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Profile preview"
                    className="w-24 h-24 rounded-full object-cover mx-auto border-4 border-barber-gold"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-barber-gold flex items-center justify-center mx-auto">
                    <i className="fas fa-user text-black text-2xl"></i>
                  </div>
                )}
              </div>
              <label className="cursor-pointer bg-barber-gold text-black px-4 py-2 rounded-lg hover:bg-yellow-400 transition-colors duration-300">
                <i className="fas fa-camera mr-2"></i>
                Upload Profile Picture
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                I am a
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
              >
                <option value="client">Client</option>
                <option value="barber">Barber</option>
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                  placeholder="+234 xxx xxx xxxx"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                placeholder="Enter your email"
              />
            </div>

            {/* Address Fields */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Street Address
              </label>
              <input
                type="text"
                name="address.street"
                value={formData.address.street}
                onChange={handleChange}
                required
                className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                placeholder="Enter your street address"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  City
                </label>
                <input
                  type="text"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                  placeholder="City"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  State
                </label>
                <select
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                >
                  <option value="Lagos">Lagos</option>
                  <option value="Abuja">Abuja</option>
                  <option value="Kano">Kano</option>
                  <option value="Rivers">Rivers</option>
                  <option value="Oyo">Oyo</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="6"
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                  placeholder="Create password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                  placeholder="Confirm password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="spinner mr-2"></div>
                  Creating Account...
                </div>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Already have an account?{' '}
              <Link
                to={`/login${roleFromUrl ? `?role=${roleFromUrl}` : ''}`}
                className="text-barber-gold hover:text-yellow-400 transition-colors duration-300"
              >
                Sign in here
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <Link
              to="/"
              className="text-gray-400 hover:text-barber-gold transition-colors duration-300"
            >
              ← Back to role selection
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;