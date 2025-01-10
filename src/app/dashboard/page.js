"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import axiosService from '@/app/services/axiosService';
import { API_URL, WS_ENDPOINTS } from '@/app/services/authService';
import TrialDashboard from './TrialDashboard';
import ActiveDashboard from './ActiveDashboard';
import ExpiredDashboard from './ExpiredDashboard';

const POLLING_INTERVAL = 30 * 60 * 1000;
const SUBSCRIPTION_STATUS_KEY = 'subscription_status';
const LAST_FETCH_TIME_KEY = 'last_fetch_time';
const MAX_RECONNECTION_ATTEMPTS = 5;
const INITIAL_RETRY_DELAY = 1000;

const DashboardRouter = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pollingTimeoutRef = useRef(null);
    const websocketRef = useRef(null);
    const reconnectionAttemptsRef = useRef(0);
    const reconnectionTimeoutRef = useRef(null);
    const isConnectingRef = useRef(false);

    // Fonction pour obtenir le token d'authentification
    const getAuthToken = useCallback(() => {
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) {
                throw new Error('No authentication token found');
            }
            return token;
        } catch (error) {
            console.error('Error getting auth token:', error);
            return null;
        }
    }, []);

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

    const setupWebSocket = useCallback(() => {
        if (isConnectingRef.current) {
            return;
        }

        const token = getAuthToken();
        if (!token) {
            console.error('Cannot establish WebSocket connection: No authentication token');
            return;
        }

        // Nettoyer la connexion existante
        if (reconnectionTimeoutRef.current) {
            clearTimeout(reconnectionTimeoutRef.current);
            reconnectionTimeoutRef.current = null;
        }

        if (websocketRef.current) {
            websocketRef.current.close();
            websocketRef.current = null;
        }

        isConnectingRef.current = true;

        try {
            // Ajouter le token dans l'URL comme paramètre de requête
            const wsUrl = new URL(WS_ENDPOINTS.TRIAL_EXPIRATION);
            wsUrl.searchParams.append('token', token);
            
            const ws = new WebSocket(wsUrl.toString());
            
            ws.onopen = () => {
                console.log('WebSocket connected successfully');
                reconnectionAttemptsRef.current = 0;
                isConnectingRef.current = false;
            };

            ws.onclose = (event) => {
                console.log('WebSocket closed:', event.code, event.reason);
                isConnectingRef.current = false;
                websocketRef.current = null;

                if (!event.wasClean && document.hasFocus()) {
                    handleReconnection();
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                isConnectingRef.current = false;
                
                if (ws.readyState !== WebSocket.CLOSED) {
                    ws.close();
                }
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'trial_expired') {
                        setSubscriptionData(prevData => ({
                            ...prevData,
                            status: 'expired',
                            trial_expired_at: data.data.trial_expired_at
                        }));

                        localStorage.setItem(SUBSCRIPTION_STATUS_KEY, JSON.stringify({
                            ...subscriptionData,
                            status: 'expired',
                            trial_expired_at: data.data.trial_expired_at
                        }));

                        fetchSubscriptionStatus(true);
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            websocketRef.current = ws;
        } catch (error) {
            console.error('Error creating WebSocket:', error);
            isConnectingRef.current = false;
            handleReconnection();
        }
    }, [subscriptionData, fetchSubscriptionStatus, getAuthToken]);

    const handleReconnection = useCallback(() => {
        if (reconnectionAttemptsRef.current >= MAX_RECONNECTION_ATTEMPTS) {
            console.log('Max reconnection attempts reached');
            return;
        }

        const backoffDelay = INITIAL_RETRY_DELAY * Math.pow(2, reconnectionAttemptsRef.current);
        console.log(`Attempting reconnection in ${backoffDelay}ms`);

        reconnectionTimeoutRef.current = setTimeout(() => {
            reconnectionAttemptsRef.current += 1;
            setupWebSocket();
        }, backoffDelay);
    }, [setupWebSocket]);

    useEffect(() => {
        fetchSubscriptionStatus();
        setupWebSocket();

        const cleanupWebSocket = () => {
            if (reconnectionTimeoutRef.current) {
                clearTimeout(reconnectionTimeoutRef.current);
            }
            if (websocketRef.current) {
                websocketRef.current.close();
                websocketRef.current = null;
            }
            isConnectingRef.current = false;
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                cleanupWebSocket();
            } else if (document.hasFocus()) {
                reconnectionAttemptsRef.current = 0;
                setupWebSocket();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            cleanupWebSocket();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchSubscriptionStatus, setupWebSocket]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 flex items-center justify-center">
            </div>
        );
    }

    if (error || !subscriptionData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4">
                <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-lg">
                    <p className="text-red-700">
                        {error || "Impossible de charger les informations d'abonnement"}
                    </p>
                </div>
            </div>
        );
    }

    if (!subscriptionData.status ||
        !['trial', 'active', 'expired'].includes(subscriptionData.status)) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4">
                <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-lg">
                    <p className="text-red-700">
                        Status d&apos;abonnement invalide
                    </p>
                </div>
            </div>
        );
    }

    const dashboardComponents = {
        trial: (
            <TrialDashboard
                remainingDays={subscriptionData.remaining_days || 0}
                trialStartDate={subscriptionData.trial_start_date}
            />
        ),
        active: (
            <ActiveDashboard
                remainingDays={subscriptionData.remaining_days || 0}
                subscriptionEndDate={subscriptionData.subscription_end_date}
            />
        ),
        expired: (
            <ExpiredDashboard
                codesLimit={subscriptionData.codes_limit || 0}
                subscriptionEndDate={subscriptionData.subscription_end_date}
            />
        )
    };

    return dashboardComponents[subscriptionData.status] || null;
};

export default DashboardRouter;