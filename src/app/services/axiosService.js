import axios from 'axios';
import { API_URL } from './authService';
import { useRouter } from 'next/navigation';

// On ne peut pas utiliser useAuth() directement ici car c'est un hook
// Nous allons plutôt créer une fonction de déconnexion réutilisable
const handleLogout = async () => {
    const router = useRouter();
    try {
        // Supprimer les cookies via l'API
        await axios.post('/api/auth/logout');
        
        // Nettoyer le localStorage si nécessaire
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');

        // Redirection vers la page de connexion
        router.push('/login');
    } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
    }
};

const axiosService = axios.create({
    baseURL: API_URL
});

// Intercepteur pour les requêtes
axiosService.interceptors.request.use(
    config => {
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (accessToken && refreshToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

// Intercepteur pour les réponses
axiosService.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config;
        const refreshToken = localStorage.getItem('refreshToken');
        const accessToken = localStorage.getItem('accessToken');

        // Vérifier si c'est une erreur 401 et qu'on a les tokens nécessaires
        if (error.response?.status === 401 && !originalRequest._retry && accessToken && refreshToken) {
            originalRequest._retry = true;

            try {
                const response = await axios.post(`${API_URL}token-refresh/`, {
                    refresh: refreshToken
                });

                const { access } = response.data;
                
                // Mettre à jour le token d'accès
                localStorage.setItem('accessToken', access);
                originalRequest.headers['Authorization'] = `Bearer ${access}`;
                
                // Réessayer la requête originale
                return axiosService(originalRequest);
            } catch (refreshError) {
                // Si le refresh échoue, déconnecter l'utilisateur
                console.error('Erreur lors du rafraîchissement du token:', refreshError);
                handleLogout();
                return Promise.reject(refreshError);
            }
        }

        // Si c'est une erreur 401 sans possibilité de refresh, déconnecter
        if (error.response?.status === 401) {
            handleLogout();
        }

        return Promise.reject(error);
    }
);

export default axiosService;