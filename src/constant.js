const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
export const API_BASE_URL = isDevelopment 
  ? 'http://localhost:8000/api' 
  : 'https://arkaiv-pets.onrender.com/api';