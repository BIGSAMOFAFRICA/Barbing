import React, { useState, useEffect } from 'react';
import { getWeatherByLocation, getWeatherRecommendation } from '../utils/weather.js';

const WeatherWidget = ({ coordinates, city, state, appointmentDate, compact = false }) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (coordinates && city) {
      fetchWeather();
    }
  }, [coordinates, city, state]);

  const fetchWeather = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await getWeatherByLocation(coordinates, city, state);
      
      if (result.success) {
        setWeather(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to load weather data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 ${compact ? 'text-center' : ''}`}>
        <div className="flex items-center justify-center">
          <div className="spinner w-5 h-5 mr-2"></div>
          <span className="text-blue-300 text-sm">Loading weather...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-500/10 border border-gray-500/30 rounded-lg p-4 text-center">
        <i className="fas fa-exclamation-triangle text-gray-400 mb-2"></i>
        <p className="text-gray-400 text-sm">{error}</p>
        {error.includes('activation') && (
          <div className="mt-3 p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
            <p className="text-orange-300 text-xs">
              <i className="fas fa-info-circle mr-1"></i>
              New OpenWeatherMap API keys take up to 2 hours to activate. Please try again later.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (!weather) return null;

  const recommendation = getWeatherRecommendation(weather);

  if (compact) {
    return (
      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-lg p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <i className={`${weather.icon} ${weather.color} text-lg mr-2`}></i>
            <div>
              <p className="text-white text-sm font-medium">{weather.temperature}°C</p>
              <p className="text-gray-400 text-xs">{weather.description}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-gray-300 text-xs">
              <i className="fas fa-eye mr-1"></i>
              {weather.humidity}% humidity
            </p>
            <p className="text-gray-300 text-xs">
              <i className="fas fa-wind mr-1"></i>
              {weather.windSpeed} km/h
            </p>
            <p className="text-xs mt-1">
              {weather.realData ? (
                <span className="text-green-400">
                  <i className="fas fa-wifi mr-1"></i>Live
                </span>
              ) : weather.activating ? (
                <span className="text-orange-400">
                  <i className="fas fa-clock mr-1"></i>Activating
                </span>
              ) : weather.description.includes('Offline') ? (
                <span className="text-orange-400">
                  <i className="fas fa-clock mr-1"></i>Activating
                </span>
              ) : (
                <span className="text-yellow-400">
                  <i className="fas fa-database mr-1"></i>Demo
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-blue-500/10 border border-blue-500/30 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <i className="fas fa-cloud-sun text-blue-400 text-xl mr-3"></i>
          <h3 className="text-white font-semibold">Weather Conditions</h3>
        </div>
        <button
          onClick={fetchWeather}
          className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
          title="Refresh weather"
        >
          <i className="fas fa-sync-alt text-sm"></i>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <i className={`${weather.icon} ${weather.color} text-3xl mb-2`}></i>
          <p className="text-2xl font-bold text-white">{weather.temperature}°C</p>
          <p className="text-gray-300 text-sm">{weather.description}</p>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">
              <i className="fas fa-eye mr-2"></i>Humidity
            </span>
            <span className="text-white text-sm">{weather.humidity}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">
              <i className="fas fa-wind mr-2"></i>Wind Speed
            </span>
            <span className="text-white text-sm">{weather.windSpeed} km/h</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">
              <i className="fas fa-map-marker-alt mr-2"></i>Location
            </span>
            <span className="text-white text-sm">{weather.location}</span>
          </div>
        </div>
      </div>

      {/* Weather Recommendation */}
      <div className={`rounded-lg p-3 ${
        recommendation.type === 'warning' ? 'bg-yellow-500/10 border border-yellow-500/30' :
        recommendation.type === 'info' ? 'bg-blue-500/10 border border-blue-500/30' :
        'bg-green-500/10 border border-green-500/30'
      }`}>
        <div className="flex items-center">
          <i className={`${recommendation.icon} ${
            recommendation.type === 'warning' ? 'text-yellow-400' :
            recommendation.type === 'info' ? 'text-blue-400' :
            'text-green-400'
          } mr-2`}></i>
          <p className={`text-sm ${
            recommendation.type === 'warning' ? 'text-yellow-300' :
            recommendation.type === 'info' ? 'text-blue-300' :
            'text-green-300'
          }`}>
            {recommendation.message}
          </p>
        </div>
      </div>

      {appointmentDate && (
        <div className="mt-3 pt-3 border-t border-gray-600">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">
              <i className="fas fa-calendar mr-1"></i>
              Service Date: {new Date(appointmentDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
            <p className="text-xs text-gray-500">
              {weather.realData ? (
                <span className="text-green-400">
                  <i className="fas fa-wifi mr-1"></i>Live Data
                </span>
              ) : weather.activating ? (
                <span className="text-orange-400">
                  <i className="fas fa-clock mr-1"></i>API Key Activating (up to 2 hours)
                </span>
              ) : weather.description.includes('Offline') ? (
                <span className="text-orange-400">
                  <i className="fas fa-exclamation-triangle mr-1"></i>API Key Activating
                </span>
              ) : (
                <span className="text-yellow-400">
                  <i className="fas fa-database mr-1"></i>Demo Data
                </span>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherWidget;