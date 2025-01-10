// hooks/useSubscription.js
"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
import { webSocketService } from '@/app/services/webSocketService';

const POLLING_INTERVAL = 30 * 60 * 1000; // 30 minutes
const SUBSCRIPTION_STATUS_KEY = 'subscription_status';
const LAST_FETCH_TIME_KEY = 'last_fetch_time';

export const useSubscription = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pollingTimeoutRef = useRef(null);
    const isComponentMountedRef = useRef(true);

    const fetchSubscriptionStatus = useCallback(async (force = false) => {
        if (!force) {
            const cachedData = localStorage.getItem(SUBSCRIPTION_STATUS_KEY);
            const lastFetchTime = localStorage.getItem(LAST_FETCH_TIME_KEY);

            if (cachedData && lastFetchTime) {
                const timeSinceLastFetch = Date.now() - parseInt(lastFetchTime);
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

            if (response?.data?.success && response?.data?.data?.subscription) {
                const newSubscriptionData = response.data.data.subscription;
                
                if (isComponentMountedRef.current) {
                    setSubscriptionData(newSubscriptionData);
                    localStorage.setItem(SUBSCRIPTION_STATUS_KEY, JSON.stringify(newSubscriptionData));
                    localStorage.setItem(LAST_FETCH_TIME_KEY, Date.now().toString());
                }
            } else {
                throw new Error('Invalid subscription data format');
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

        // Configuration du polling
        const setupPolling = () => {
            if (isComponentMountedRef.current) {
                pollingTimeoutRef.current = setTimeout(() => {
                    fetchSubscriptionStatus(true);
                    setupPolling();
                }, POLLING_INTERVAL);
            }
        };

        setupPolling();

        // Configuration du WebSocket
        webSocketService.connect('subscription/status/');
        
        // Écoute des mises à jour WebSocket
        const removeListener = webSocketService.addListener('subscription/status/', (data) => {
            if (data.type === 'subscription_status_change' && isComponentMountedRef.current) {
                fetchSubscriptionStatus(true);
            }
        });

        // Rafraîchir les données quand l'onglet reprend le focus
        const handleFocus = () => {
            if (isComponentMountedRef.current) {
                fetchSubscriptionStatus(true);
            }
        };

        window.addEventListener('focus', handleFocus);

        // Cleanup
        return () => {
            isComponentMountedRef.current = false;
            if (pollingTimeoutRef.current) {
                clearTimeout(pollingTimeoutRef.current);
            }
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