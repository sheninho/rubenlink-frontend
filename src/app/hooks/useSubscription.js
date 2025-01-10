// hooks/useSubscription.js
"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';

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
            const response = await axiosService.get(`${API_URL}subscription/status/`);

            if (response.data?.success && response.data?.data?.subscription) {
                const newSubscriptionData = response.data.data.subscription;
                setSubscriptionData(newSubscriptionData);

                localStorage.setItem(SUBSCRIPTION_STATUS_KEY, JSON.stringify(newSubscriptionData));
                localStorage.setItem(LAST_FETCH_TIME_KEY, Date.now().toString());
            } else {
                throw new Error('Invalid subscription data format');
            }
        } catch (error) {
            console.error('Subscription loading error:', error);
            setError("Erreur lors du chargement du statut de l'abonnement");
        } finally {
            setLoading(false);
        }
    }, []);

    const connectWebSocket = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
        }

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws/trial/expiration/`;

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log('WebSocket connected');
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
                reconnectTimeoutRef.current = null;
            }
        };

        ws.onclose = () => {
            console.log('WebSocket disconnected');
            reconnectTimeoutRef.current = setTimeout(() => {
                connectWebSocket();
            }, WS_RECONNECT_TIMEOUT);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            ws.close();
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'trial_expired') {
                    fetchSubscriptionStatus(true);

                    if (data.data?.subscription_status) {
                        setSubscriptionData(prevData => ({
                            ...prevData,
                            ...data.data
                        }));
                    }
                }
            } catch (error) {
                console.error('Error parsing WebSocket message:', error);
            }
        };
    }, [fetchSubscriptionStatus]);

    useEffect(() => {
        fetchSubscriptionStatus();

        const setupPolling = () => {
            pollingTimeoutRef.current = setTimeout(() => {
                fetchSubscriptionStatus(true);
                setupPolling();
            }, POLLING_INTERVAL);
        };

        setupPolling();
        connectWebSocket();

        const handleFocus = () => {
            fetchSubscriptionStatus(true);
        };

        window.addEventListener('focus', handleFocus);

        return () => {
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