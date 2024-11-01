import axios from 'axios';
import { API_URL } from '../services/authService';

export const generateUniqueCode = async () => {
    try {
        const response = await axios.post(`${API_URL}generate-code/`);
        return response.data.code;
    } catch (error) {
        console.error('Erreur lors de la génération du code unique:', error);
        throw error; // Propagez l'erreur pour une meilleure gestion
    }
};

export const getUniqueCode = async () => {
    if (typeof window !== 'undefined') {
        let code = localStorage.getItem('uniqueCode');
        if (!code) {
            try {
                code = await generateUniqueCode();
                if (code) {
                    localStorage.setItem('uniqueCode', code);
                }
            } catch (error) {
                console.error('Erreur lors de la récupération du code unique:', error);
                // Vous pouvez gérer l'erreur ici, par exemple en retournant null ou en lançant une nouvelle erreur
            }
        }
        return code;
    }
    return null;
};


export const setUniqueCode = (code) => {
    if (typeof window !== 'undefined' && code) {
        localStorage.setItem('uniqueCode', code);
    }
};