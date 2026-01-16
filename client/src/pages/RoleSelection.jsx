import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const RoleSelection = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-barber-dark via-barber-charcoal to-black flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Back to Landing Page */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <Link 
            to="/" 
            className="inline-flex items-center text-barber-gold hover:text-yellow-400 transition-colors duration-300"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Home
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">
            Welcome to
            <span className="text-barber-gold block">Elite Barber Studio</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Choose your role to get started with our premium booking platform
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Client Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-barber-charcoal rounded-lg p-8 hover:bg-black/60 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl card-hover"
          >
            <div className="text-barber-gold text-6xl mb-6">
              <i className="fas fa-user"></i>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-white">I'm a Client</h3>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Book appointments, browse services, and enjoy premium barbering at your convenience.
            </p>
            <ul className="text-gray-300 space-y-2 mb-8 text-left">
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                Browse available services
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                Book appointments online
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                Track booking status
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                Home service available
              </li>
            </ul>
            <Link
              to="/login?role=client"
              className="btn-primary w-full inline-block text-center"
            >
              Continue as Client
            </Link>
            <p className="text-gray-400 text-sm mt-3">
              New here?{' '}
              <Link to="/register?role=client" className="text-barber-gold hover:text-yellow-400">
                Create account
              </Link>
            </p>
          </motion.div>

          {/* Barber Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="bg-barber-charcoal rounded-lg p-8 hover:bg-black/60 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl card-hover"
          >
            <div className="text-barber-gold text-6xl mb-6">
              <i className="fas fa-cut"></i>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-white">I'm a Barber</h3>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Manage your bookings, track earnings, and grow your barbering business.
            </p>
            <ul className="text-gray-300 space-y-2 mb-8 text-left">
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                Manage all bookings
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                Track earnings & stats
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                Update booking status
              </li>
              <li className="flex items-center">
                <i className="fas fa-check text-barber-gold mr-2"></i>
                View client locations
              </li>
            </ul>
            <Link
              to="/login?role=barber"
              className="btn-primary w-full inline-block text-center"
            >
              Continue as Barber
            </Link>
            <p className="text-gray-400 text-sm mt-3">
              New here?{' '}
              <Link to="/register?role=barber" className="text-barber-gold hover:text-yellow-400">
                Create account
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;