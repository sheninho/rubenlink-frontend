import axios from 'axios';

// Fonction pour récupérer les informations de l'utilisateur
export const getUserInfo = () => {
    if (typeof window !== 'undefined') {
        const userString = localStorage.getItem('user');
        return userString ? JSON.parse(userString) : null;
    }
    return null;
};

// Fonction pour vérifier si l'utilisateur est authentifié
export const isAuthenticated = () => {
    if (typeof window !== 'undefined') {
        return !!(localStorage.getItem('accessToken') && localStorage.getItem('refreshToken'));
    }
    return false;
};

// Fonction pour la déconnexion
export const logout = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        localStorage.removeItem('uniqueCode');
        // Vous pouvez ajouter ici une redirection vers la page de connexion si nécessaire
    }
};

// Fonction pour la connexion
export const login = async (access_token, refresh_token, user) => {
        localStorage.setItem('accessToken', access_token);
        localStorage.setItem('refreshToken', refresh_token);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('uniqueCode', user.unique_code);
};