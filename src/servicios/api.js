import { apiOrigen } from './conexion.js';
import axios from 'axios';
import { invalidarSesionSiCorresponde } from './sesion.js';

// Configuración base de Axios
const api = axios.create({
  baseURL: apiOrigen, // URL del backend de FastAPI
  timeout: 45000, // Espera hasta 45s por si el servidor está despertando
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para inyectar el token en cada petición
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token && !config.sinAutenticacion && !config.headers.get('Authorization')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    invalidarSesionSiCorresponde(error, localStorage, () => window.dispatchEvent(new Event('huellas:sesion-vencida')));
    return Promise.reject(error);
  }
);

export default api;
