import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:5000',
});

// Helper function to get token from localStorage
const getToken = () => {
  return localStorage.getItem('weather_app_token');
};

// Add request interceptor to include token in all requests
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.params = {
        ...config.params,
        token: token
      };
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const fetchWeather = async (city) => {
  try {
    const res = await api.get(`/api/weather`, {
      params: { city }
    });
    return res.data;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Cannot connect to server. Please make sure the backend is running on port 5000.');
    }
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
};

// Add login function
export const login = async (provider) => {
  try {
    // For demo purposes, we'll create a mock token
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const token = `demo_token_${provider}_${Date.now()}`;
    return { token };
  } catch (error) {
    console.error('Login error:', error);
    throw new Error('Authentication failed. Please try again.');
  }
};

// map Open-Meteo weather codes to friendly text
export const weatherCodeText = (code) => {
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Drizzle: Light',
    53: 'Drizzle: Moderate',
    55: 'Drizzle: Dense',
    61: 'Rain: Slight',
    63: 'Rain: Moderate',
    65: 'Rain: Heavy',
    71: 'Snow fall: Slight',
    73: 'Snow fall: Moderate',
    75: 'Snow fall: Heavy',
    80: 'Rain showers: Slight',
    81: 'Rain showers: Moderate',
    82: 'Rain showers: Violent',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Thunderstorm with heavy hail'
  };
  return map[code] ?? `Code ${code}`;
};