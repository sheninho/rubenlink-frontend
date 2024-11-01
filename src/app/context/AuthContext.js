"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { eventEmitter } from '../services/eventEmitter';
import axiosService from '../services/axiosService';
import { API_URL } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [authState, setAuthState] = useState({
        accessToken: null,
        refreshToken: null,
        isAuthenticated: null, // Initial state is null
        isUserLoading: true, // Initial state for loading
        redirectUrl: '',
    });
    const router = useRouter();

    useEffect(() => {
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        const redirectUrl = localStorage.getItem('redirectUrl') || '';

        if (accessToken && refreshToken) {
            setAuthState(prev => ({
                ...prev,
                accessToken,
                refreshToken,
                isAuthenticated: true,
                isUserLoading: false, // Set isLoading to false after successful verification
                redirectUrl,
            }));
        } else {
            setAuthState(prev => ({ ...prev, isAuthenticated: false, isUserLoading: false }));
        }
    }, []);

    const login = (accessToken, refreshToken) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        setAuthState(prev => ({ ...prev, accessToken, refreshToken, isAuthenticated: true, isUserLoading: false })); // Set isLoading to false after login
        redirectToStoredUrl();
    };

    const logout = useCallback(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('redirectUrl');
        setAuthState({ accessToken: null, refreshToken: null, isAuthenticated: false, isUserLoading: false });
        router.push('/auth/connexion')
    }, [router]);

    const setRedirectAfterLogin = (url) => {
        localStorage.setItem('redirectUrl', url);
        setAuthState(prev => ({ ...prev, redirectUrl: url }));
    };

    const redirectToStoredUrl = () => {
        const storedUrl = localStorage.getItem('redirectUrl');
        if (storedUrl) {
            router.push(storedUrl);
            localStorage.removeItem('redirectUrl');
        } else {
            router.push('/'); // Rediriger vers la page d'accueil
        }
        setAuthState(prev => ({ ...prev, redirectUrl: '' }));
    };


    useEffect(() => {
        const handleLogout = () => logout();
        eventEmitter.on('logout', handleLogout);
        return () => {
            eventEmitter.off('logout', handleLogout);
        };
    }, [logout]);

    return (
        <AuthContext.Provider value={{ ...authState, login, logout, setRedirectAfterLogin }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
