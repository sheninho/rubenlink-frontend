import axios from 'axios';
import { API_URL } from './authService';
import { useAuth } from '@/app/context/AuthContext.js';

const axiosService = axios.create({
    baseURL: `${API_URL}`
});

axiosService.interceptors.request.use(config => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (accessToken && refreshToken) {
        console.log('Token d\'accès envoyé:', accessToken);
        console.log('Token de rafraichissement envoyé:', refreshToken);
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

axiosService.interceptors.response.use(response => response, async error => {
    const originalRequest = error.config;
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (error.response.status === 401 && !originalRequest._retry && accessToken && refreshToken) {
        originalRequest._retry = true;
        try {
            const response = await axios.post(`${API_URL}token-refresh/`, {
                refresh: refreshToken
            });
            const { access } = response.data;
            localStorage.setItem('accessToken', access);
            originalRequest.headers['Authorization'] = `Bearer ${access}`;
            return axiosService(originalRequest);
        } catch (refreshError) {
            const { logout } = useAuth();
            logout();
            console.error('Erreur lors du rafraîchissement du token', refreshError);
            return Promise.reject(refreshError);
        }
    }
    return Promise.reject(error);
});

export default axiosService;