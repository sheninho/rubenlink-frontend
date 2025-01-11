"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
import { webSocketService } from '@/app/services/webSocketService';

const POLLING_INTERVAL = 30 * 60 * 1000; // 30 minutes
const SUBSCRIPTION_STATUS_KEY = 'subscription_status';
const LAST_FETCH_TIME_KEY = 'last_fetch_time';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes de cache

export const useSubscription = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pollingTimeoutRef = useRef(null);
    const isComponentMountedRef = useRef(true);
    const lastFetchRef = useRef(0);

    const fetchSubscriptionStatus = useCallback(async (force = false) => {
        // Éviter les requêtes trop fréquentes
        const now = Date.now();
        if (!force && (now - lastFetchRef.current) < CACHE_DURATION) {
            return;
        }

        if (!force) {
            const cachedData = localStorage.getItem(SUBSCRIPTION_STATUS_KEY);
            const lastFetchTime = localStorage.getItem(LAST_FETCH_TIME_KEY);

            if (cachedData && lastFetchTime) {
                const timeSinceLastFetch = now - parseInt(lastFetchTime);
                if (timeSinceLastFetch < POLLING_INTERVAL) {
                    setSubscriptionData(JSON.parse(cachedData));
                    setLoading(false);
                    return;
                }
            }
        }

        try {
            setLoading(true);
            setError(null);
            const response = await axiosService.get(`${API_URL}subscription/status/`);
            lastFetchRef.current = now;

            if (response?.data?.success && response?.data?.data?.subscription) {
                const newSubscriptionData = response.data.data.subscription;
                
                if (isComponentMountedRef.current) {
                    setSubscriptionData(newSubscriptionData);
                    localStorage.setItem(SUBSCRIPTION_STATUS_KEY, JSON.stringify(newSubscriptionData));
                    localStorage.setItem(LAST_FETCH_TIME_KEY, now.toString());
                }
            }
        } catch (error) {
            console.error('Subscription loading error:', error);
            if (isComponentMountedRef.current) {
                setError("Erreur lors du chargement du statut de l'abonnement");
            }
        } finally {
            if (isComponentMountedRef.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        isComponentMountedRef.current = true;
        fetchSubscriptionStatus();

        // Configuration du WebSocket
        webSocketService.connect('subscription/status/');
        
        const removeListener = webSocketService.addListener('subscription/status/', (data) => {
            if (data.type === 'subscription_status_change' && isComponentMountedRef.current) {
                fetchSubscriptionStatus(true);
            }
        });

        // Polling avec intervalle
        pollingTimeoutRef.current = setInterval(() => {
            if (isComponentMountedRef.current) {
                fetchSubscriptionStatus(true);
            }
        }, POLLING_INTERVAL);

        // Focus handler avec debounce
        let focusTimeout;
        const handleFocus = () => {
            clearTimeout(focusTimeout);
            focusTimeout = setTimeout(() => {
                if (isComponentMountedRef.current) {
                    fetchSubscriptionStatus();
                }
            }, 1000);
        };

        window.addEventListener('focus', handleFocus);

        return () => {
            isComponentMountedRef.current = false;
            clearInterval(pollingTimeoutRef.current);
            clearTimeout(focusTimeout);
            removeListener();
            webSocketService.disconnect('subscription/status/');
            window.removeEventListener('focus', handleFocus);
        };
    }, [fetchSubscriptionStatus]);

    return {
        subscriptionData,
        loading,
        error,
        refreshSubscription: () => fetchSubscriptionStatus(true)
    };
};