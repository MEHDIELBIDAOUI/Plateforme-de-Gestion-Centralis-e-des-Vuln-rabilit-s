import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour injecter automatiquement le jeton JWT dans chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('soc_jwt_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour capturer les erreurs 401 (Jeton invalide/expiré)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Déconnexion automatique en cas de session expirée (sauf si on est sur la page login)
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('soc_jwt_token');
        localStorage.removeItem('soc_user_data');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
