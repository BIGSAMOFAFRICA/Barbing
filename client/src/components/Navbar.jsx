import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

const Navbar = () => {
  const { user, logout, isClient, isBarber } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const ProfilePicture = ({ user, size = 'w-8 h-8' }) => {
    if (user?.profilePicture) {
      return (
        <img
          src={user.profilePicture}
          alt={user.name}
          className={`${size} rounded-full object-cover border-2 border-barber-gold`}
          onError={(e) => {
            // Fallback to default avatar if image fails to load
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      );
    }
    
    return (
      <div className={`${size} rounded-full bg-barber-gold flex items-center justify-center`}>
        <i className="fas fa-user text-black text-sm"></i>
      </div>
    );
  };

  return (
    <nav className="bg-black/90 backdrop-blur-sm fixed w-full z-50 top-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to={isClient ? '/client' : isBarber ? '/barber' : '/'} className="text-2xl font-bold text-barber-gold">
            Elite Barber Studio
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isClient && (
              <>
                <Link to="/client" className="hover:text-barber-gold transition-colors duration-300">
                  Dashboard
                </Link>
                <Link to="/book" className="hover:text-barber-gold transition-colors duration-300">
                  Book Appointment
                </Link>
              </>
            )}
            
            {isBarber && (
              <Link to="/barber" className="hover:text-barber-gold transition-colors duration-300">
                Dashboard
              </Link>
            )}

            <Link to="/profile" className="hover:text-barber-gold transition-colors duration-300">
              Profile
            </Link>

            {/* User Info */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <ProfilePicture user={user} />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-white">{user?.name}</span>
                  <span className="text-xs text-barber-gold capitalize">{user?.role}</span>
                </div>
              </div>
              
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-300 flex items-center space-x-2"
              >
                <i className="fas fa-sign-out-alt"></i>
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden text-barber-gold"
          >
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-black/95 rounded-lg mt-2 p-4">
            <div className="flex flex-col space-y-4">
              {/* User Profile Section */}
              <div className="flex items-center space-x-3 pb-4 border-b border-gray-700">
                <ProfilePicture user={user} size="w-12 h-12" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-white">{user?.name}</span>
                  <span className="text-xs text-barber-gold capitalize">{user?.role}</span>
                </div>
              </div>

              {isClient && (
                <>
                  <Link
                    to="/client"
                    className="hover:text-barber-gold transition-colors duration-300 flex items-center space-x-2"
                    onClick={toggleMenu}
                  >
                    <i className="fas fa-tachometer-alt w-4"></i>
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/book"
                    className="hover:text-barber-gold transition-colors duration-300 flex items-center space-x-2"
                    onClick={toggleMenu}
                  >
                    <i className="fas fa-calendar-plus w-4"></i>
                    <span>Book Appointment</span>
                  </Link>
                </>
              )}
              
              {isBarber && (
                <Link
                  to="/barber"
                  className="hover:text-barber-gold transition-colors duration-300 flex items-center space-x-2"
                  onClick={toggleMenu}
                >
                  <i className="fas fa-tachometer-alt w-4"></i>
                  <span>Dashboard</span>
                </Link>
              )}

              <Link
                to="/profile"
                className="hover:text-barber-gold transition-colors duration-300 flex items-center space-x-2"
                onClick={toggleMenu}
              >
                <i className="fas fa-user-cog w-4"></i>
                <span>Profile</span>
              </Link>

              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-300 w-full flex items-center justify-center space-x-2"
              >
                <i className="fas fa-sign-out-alt"></i>
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;