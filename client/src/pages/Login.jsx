import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const { login, logout, isAuthenticated, isClient, isBarber } = useAuth();
  const navigate = useNavigate();
  const roleFromUrl = searchParams.get('role');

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
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      // Validate role if coming from role-specific login page
      if (roleFromUrl && result.user.role !== roleFromUrl) {
        // User is trying to log in with wrong role
        const correctRole = result.user.role === 'client' ? 'Client' : 'Barber';
        const attemptedRole = roleFromUrl === 'client' ? 'Client' : 'Barber';
        
        // Log them out immediately
        await logout();
        
        toast.error(`This is a ${correctRole} account. Please use the ${correctRole} login page.`);
        setIsLoading(false);
        return;
      }
      
      // Navigate to appropriate dashboard
      if (result.user.role === 'client') {
        navigate('/client');
      } else if (result.user.role === 'barber') {
        navigate('/barber');
      }
    }
    
    setIsLoading(false);
  };

  if (isLoading) {
    return <LoadingSpinner text="Signing you in..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-barber-dark via-barber-charcoal to-black flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-barber-charcoal rounded-lg p-8 shadow-2xl"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-gray-300">
              Sign in to your account
            </p>
            {roleFromUrl && (
              <div className={`mt-4 inline-flex items-center px-4 py-2 rounded-full ${
                roleFromUrl === 'barber' 
                  ? 'bg-barber-gold text-black' 
                  : 'bg-blue-600 text-white'
              }`}>
                <i className={`fas ${roleFromUrl === 'barber' ? 'fa-cut' : 'fa-user'} mr-2`}></i>
                Logging in as {roleFromUrl === 'barber' ? 'Barber' : 'Client'}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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
                className="w-full bg-black/50 border border-gray-600 rounded-lg px-4 py-3 text-white input-focus"
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="spinner mr-2"></div>
                  Signing In...
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Don't have an account?{' '}
              <Link
                to={`/register${roleFromUrl ? `?role=${roleFromUrl}` : ''}`}
                className="text-barber-gold hover:text-yellow-400 transition-colors duration-300"
              >
                Create one here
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

export default Login;