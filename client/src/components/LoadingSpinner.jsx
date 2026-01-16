import React from 'react';

const LoadingSpinner = ({ size = 'large', text = 'Loading...' }) => {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-barber-dark">
      <div className={`spinner ${sizeClasses[size]} mb-4`}></div>
      <p className="text-gray-300 text-lg">{text}</p>
    </div>
  );
};

export default LoadingSpinner;