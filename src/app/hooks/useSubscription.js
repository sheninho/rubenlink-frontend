// hooks/useSubscription.js
"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import axiosService from '@/app/services/axiosService';
import { API_URL, WS_URL } from '@/app/services/authService';

const POLLING_INTERVAL = 30 * 60 * 1000; // 30 minutes
const SUBSCRIPTION_STATUS_KEY = 'subscription_status';
const LAST_FETCH_TIME_KEY = 'last_fetch_time';
const WS_RECONNECT_TIMEOUT = 5000; // 5 secondes

export const useSubscription = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pollingTimeoutRef = useRef(null);
    const wsRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const isComponentMountedRef = useRef(true); // Pour éviter les mises à jour sur un composant démonté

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
            const response = await axiosService.get(`${API_URL}/subscription/status/`); // Ajout du slash manquant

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

    const connectWebSocket = useCallback(() => {
        if (!WS_URL) {
            console.error('WebSocket URL is not configured');
            return;
        }

        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.close();
        }

        const authToken = localStorage.getItem('accesToken');
        if (!authToken) {
            console.error('No auth token available for WebSocket connection');
            return;
        }

        try {
            const wsUrl = `${WS_URL}/subscription/status/?token=${authToken}`; // URL corrigée selon le routing Django

            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log('WebSocket connected');
                if (reconnectTimeoutRef.current) {
                    clearTimeout(reconnectTimeoutRef.current);
                    reconnectTimeoutRef.current = null;
                }
            };

            ws.onclose = (event) => {
                console.log('WebSocket disconnected:', event.code, event.reason);
                if (localStorage.getItem('accesToken') && isComponentMountedRef.current) {
                    reconnectTimeoutRef.current = setTimeout(() => {
                        connectWebSocket();
                    }, WS_RECONNECT_TIMEOUT);
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'subscription_status_change' && isComponentMountedRef.current) {
                        fetchSubscriptionStatus(true);
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };
        } catch (error) {
            console.error('Error creating WebSocket connection:', error);
        }
    }, [fetchSubscriptionStatus]);

    useEffect(() => {
        isComponentMountedRef.current = true;
        fetchSubscriptionStatus();

        const setupPolling = () => {
            if (isComponentMountedRef.current) {
                pollingTimeoutRef.current = setTimeout(() => {
                    fetchSubscriptionStatus(true);
                    setupPolling();
                }, POLLING_INTERVAL);
            }
        };

        setupPolling();
        connectWebSocket();

        const handleFocus = () => {
            if (isComponentMountedRef.current) {
                fetchSubscriptionStatus(true);
            }
        };

        window.addEventListener('focus', handleFocus);

        return () => {
            isComponentMountedRef.current = false;
            if (pollingTimeoutRef.current) {
                clearTimeout(pollingTimeoutRef.current);
            }
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
            if (wsRef.current) {
                wsRef.current.close();
            }
            window.removeEventListener('focus', handleFocus);
        };
    }, [fetchSubscriptionStatus, connectWebSocket]);

    return {
        subscriptionData,
        loading,
        error,
        refreshSubscription: () => fetchSubscriptionStatus(true)
    };
};