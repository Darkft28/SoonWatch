import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '';

const apiClient = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  withCredentials: true,
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.error) {
      return Promise.reject(new Error(error.response.data.error));
    }
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('La requête a expiré. Veuillez réessayer.'));
    }
    if (!error.response) {
      return Promise.reject(new Error('Erreur réseau. Vérifiez que le serveur est démarré.'));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
