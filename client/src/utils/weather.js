// Weather utility for home services - LIVE DATA ONLY
const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Map OpenWeatherMap icons to FontAwesome icons
const weatherIconMap = {
  '01d': { icon: 'fas fa-sun', color: 'text-yellow-400', condition: 'sunny' },
  '01n': { icon: 'fas fa-moon', color: 'text-blue-300', condition: 'clear' },
  '02d': { icon: 'fas fa-cloud-sun', color: 'text-blue-400', condition: 'partly-cloudy' },
  '02n': { icon: 'fas fa-cloud-moon', color: 'text-blue-300', condition: 'partly-cloudy' },
  '03d': { icon: 'fas fa-cloud', color: 'text-gray-400', condition: 'cloudy' },
  '03n': { icon: 'fas fa-cloud', color: 'text-gray-400', condition: 'cloudy' },
  '04d': { icon: 'fas fa-cloud', color: 'text-gray-500', condition: 'overcast' },
  '04n': { icon: 'fas fa-cloud', color: 'text-gray-500', condition: 'overcast' },
  '09d': { icon: 'fas fa-cloud-rain', color: 'text-blue-600', condition: 'rainy' },
  '09n': { icon: 'fas fa-cloud-rain', color: 'text-blue-600', condition: 'rainy' },
  '10d': { icon: 'fas fa-cloud-sun-rain', color: 'text-blue-500', condition: 'light-rain' },
  '10n': { icon: 'fas fa-cloud-moon-rain', color: 'text-blue-500', condition: 'light-rain' },
  '11d': { icon: 'fas fa-bolt', color: 'text-purple-400', condition: 'stormy' },
  '11n': { icon: 'fas fa-bolt', color: 'text-purple-400', condition: 'stormy' },
  '13d': { icon: 'fas fa-snowflake', color: 'text-cyan-400', condition: 'snow' },
  '13n': { icon: 'fas fa-snowflake', color: 'text-cyan-400', condition: 'snow' },
  '50d': { icon: 'fas fa-smog', color: 'text-gray-500', condition: 'mist' },
  '50n': { icon: 'fas fa-smog', color: 'text-gray-500', condition: 'mist' }
};

export const getWeatherByLocation = async (coordinates, city, state) => {
  if (!WEATHER_API_KEY) {
    throw new Error('Weather API key is required. Please add VITE_WEATHER_API_KEY to your .env file.');
  }

  try {
    console.log('Fetching live weather data for:', city, state);
    
    // Use real OpenWeatherMap API
    const url = `${WEATHER_BASE_URL}/weather?lat=${coordinates.lat}&lon=${coordinates.lng}&appid=${WEATHER_API_KEY}&units=metric`;
    console.log('Weather API URL:', url.replace(WEATHER_API_KEY, 'API_KEY_HIDDEN'));
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Weather API error:', response.status, errorData);
      
      if (response.status === 401) {
        // Return activation pending status instead of throwing error
        return {
          success: true,
          data: {
            temperature: '--',
            condition: 'activating',
            description: 'API Key Activating (up to 2 hours)',
            humidity: '--',
            windSpeed: '--',
            pressure: '--',
            visibility: null,
            icon: 'fas fa-clock',
            color: 'text-orange-400',
            location: `${city}, ${state}`,
            timestamp: new Date().toISOString(),
            realData: false,
            apiSource: 'OpenWeatherMap (Activating)',
            activating: true
          }
        };
      }
      
      if (response.status === 429) {
        throw new Error('API rate limit exceeded. Please try again later.');
      }
      
      throw new Error(`Weather API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
    }
    
    const data = await response.json();
    console.log('Live weather data received:', data);
    
    // Map API response to our format
    const iconData = weatherIconMap[data.weather[0].icon] || {
      icon: 'fas fa-cloud',
      color: 'text-gray-400',
      condition: 'unknown'
    };
    
    return {
      success: true,
      data: {
        temperature: Math.round(data.main.temp),
        condition: iconData.condition,
        description: data.weather[0].description
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' '),
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind?.speed * 3.6) || 0, // Convert m/s to km/h
        pressure: data.main.pressure,
        visibility: data.visibility ? Math.round(data.visibility / 1000) : null, // Convert to km
        icon: iconData.icon,
        color: iconData.color,
        location: `${city}, ${state}`,
        timestamp: new Date().toISOString(),
        realData: true,
        apiSource: 'OpenWeatherMap'
      }
    };
  } catch (error) {
    console.error('Weather fetch error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch weather data'
    };
  }
};

export const getWeatherIcon = (condition) => {
  const icons = {
    'sunny': 'fas fa-sun',
    'clear': 'fas fa-moon',
    'partly-cloudy': 'fas fa-cloud-sun',
    'cloudy': 'fas fa-cloud',
    'overcast': 'fas fa-cloud',
    'rainy': 'fas fa-cloud-rain',
    'light-rain': 'fas fa-cloud-sun-rain',
    'stormy': 'fas fa-bolt',
    'snow': 'fas fa-snowflake',
    'mist': 'fas fa-smog',
    'hot': 'fas fa-thermometer-full',
    'cold': 'fas fa-snowflake'
  };
  
  return icons[condition] || 'fas fa-cloud';
};

export const getWeatherColor = (condition) => {
  const colors = {
    'sunny': 'text-yellow-400',
    'clear': 'text-blue-300',
    'partly-cloudy': 'text-blue-400',
    'cloudy': 'text-gray-400',
    'overcast': 'text-gray-500',
    'rainy': 'text-blue-600',
    'light-rain': 'text-blue-500',
    'stormy': 'text-purple-400',
    'snow': 'text-cyan-400',
    'mist': 'text-gray-500',
    'hot': 'text-red-400',
    'cold': 'text-cyan-400'
  };
  
  return colors[condition] || 'text-gray-400';
};

export const getWeatherRecommendation = (weather) => {
  const { condition, temperature } = weather;
  
  if (condition === 'rainy' || condition === 'stormy' || condition === 'light-rain') {
    return {
      message: 'Rainy weather - consider rescheduling or bring protective equipment',
      type: 'warning',
      icon: 'fas fa-exclamation-triangle'
    };
  }
  
  if (condition === 'snow') {
    return {
      message: 'Snow conditions - exercise caution and dress warmly',
      type: 'warning',
      icon: 'fas fa-snowflake'
    };
  }
  
  if (temperature > 35) {
    return {
      message: 'Very hot weather - bring extra water and cooling equipment',
      type: 'info',
      icon: 'fas fa-thermometer-full'
    };
  }
  
  if (temperature < 10) {
    return {
      message: 'Cold weather - dress warmly for outdoor service',
      type: 'info',
      icon: 'fas fa-snowflake'
    };
  }
  
  if (condition === 'mist' || condition === 'overcast') {
    return {
      message: 'Limited visibility - take extra care during travel',
      type: 'info',
      icon: 'fas fa-eye-slash'
    };
  }
  
  return {
    message: 'Excellent weather conditions for home service',
    type: 'success',
    icon: 'fas fa-check-circle'
  };
};