// Geocoding utility using Nominatim (OpenStreetMap's free geocoding service)

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/search';

/**
 * Geocode an address to get coordinates
 * @param {string} address - Full address string
 * @param {string} city - City name
 * @param {string} state - State name
 * @param {string} country - Country name (default: Nigeria)
 * @returns {Promise<{lat: number, lng: number, display_name: string} | null>}
 */
export const geocodeAddress = async (address, city = '', state = '', country = 'Nigeria') => {
  try {
    // Construct the full address
    const fullAddress = [address, city, state, country].filter(Boolean).join(', ');
    
    // Build query parameters
    const params = new URLSearchParams({
      q: fullAddress,
      format: 'json',
      limit: '1',
      countrycodes: 'ng', // Restrict to Nigeria
      addressdetails: '1'
    });

    const response = await fetch(`${NOMINATIM_BASE_URL}?${params}`, {
      headers: {
        'User-Agent': 'BarberBookingApp/1.0'
      }
    });

    if (!response.ok) {
      throw new Error('Geocoding request failed');
    }

    const data = await response.json();
    
    if (data && data.length > 0) {
      const result = data[0];
      return {
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
        display_name: result.display_name,
        address_components: result.address
      };
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * Reverse geocode coordinates to get address
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<string | null>}
 */
export const reverseGeocode = async (lat, lng) => {
  try {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lng.toString(),
      format: 'json',
      addressdetails: '1'
    });

    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
      headers: {
        'User-Agent': 'BarberBookingApp/1.0'
      }
    });

    if (!response.ok) {
      throw new Error('Reverse geocoding request failed');
    }

    const data = await response.json();
    
    if (data && data.display_name) {
      return data.display_name;
    }

    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};

/**
 * Get user's current location
 * @returns {Promise<{lat: number, lng: number} | null>}
 */
export const getCurrentLocation = () => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.warn('Geolocation is not supported by this browser');
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (error) => {
        console.warn('Error getting current location:', error);
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  });
};

/**
 * Get default coordinates for Nigerian cities
 * @param {string} city - City name
 * @param {string} state - State name
 * @returns {{lat: number, lng: number}}
 */
export const getDefaultCoordinates = (city = '', state = '') => {
  const cityCoordinates = {
    // Lagos State
    'lagos': { lat: 6.5244, lng: 3.3792 },
    'ikeja': { lat: 6.5954, lng: 3.3364 },
    'victoria island': { lat: 6.4281, lng: 3.4219 },
    'lekki': { lat: 6.4698, lng: 3.5852 },
    
    // Abuja
    'abuja': { lat: 9.0765, lng: 7.3986 },
    'garki': { lat: 9.0579, lng: 7.4951 },
    'wuse': { lat: 9.0579, lng: 7.4951 },
    
    // Kano State
    'kano': { lat: 12.0022, lng: 8.5920 },
    
    // Rivers State
    'port harcourt': { lat: 4.8156, lng: 7.0498 },
    
    // Oyo State
    'ibadan': { lat: 7.3775, lng: 3.9470 },
    
    // Default fallback (Lagos)
    'default': { lat: 6.5244, lng: 3.3792 }
  };

  const cityKey = city.toLowerCase();
  const stateKey = state.toLowerCase();

  // Try to find by city first
  if (cityCoordinates[cityKey]) {
    return cityCoordinates[cityKey];
  }

  // Try to find by state
  if (cityCoordinates[stateKey]) {
    return cityCoordinates[stateKey];
  }

  // Return default (Lagos)
  return cityCoordinates.default;
};