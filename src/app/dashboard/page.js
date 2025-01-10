"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import axiosService from '@/app/services/axiosService';
import { API_URL, WS_ENDPOINTS } from '@/app/services/authService';
import TrialDashboard from './TrialDashboard';
import ActiveDashboard from './ActiveDashboard';
import ExpiredDashboard from './ExpiredDashboard';

const POLLING_INTERVAL = 30 * 60 * 1000; // 30 minutes
const SUBSCRIPTION_STATUS_KEY = 'subscription_status';
const LAST_FETCH_TIME_KEY = 'last_fetch_time';
const RECONNECTION_DELAY = 5000; // 5 seconds
const MAX_RECONNECTION_ATTEMPTS = 3;

const DashboardRouter = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pollingTimeoutRef = useRef(null);
    const websocketRef = useRef(null);
    const reconnectionAttemptsRef = useRef(0);
    const isConnectingRef = useRef(false);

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
        // Prevent multiple simultaneous connection attempts
        if (isConnectingRef.current || 
            (websocketRef.current && websocketRef.current.readyState === WebSocket.CONNECTING)) {
            return;
        }

        // Reset connection if it exists
        if (websocketRef.current) {
            websocketRef.current.close();
            websocketRef.current = null;
        }

        isConnectingRef.current = true;

        const ws = new WebSocket(WS_ENDPOINTS.TRIAL_EXPIRATION);

        ws.onopen = () => {
            console.log('WebSocket connected');
            reconnectionAttemptsRef.current = 0;
            isConnectingRef.current = false;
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

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            isConnectingRef.current = false;
        };

        ws.onclose = () => {
            console.log('WebSocket disconnected');
            isConnectingRef.current = false;

            // Only attempt to reconnect if the page is focused and we haven't exceeded max attempts
            if (document.hasFocus() && reconnectionAttemptsRef.current < MAX_RECONNECTION_ATTEMPTS) {
                reconnectionAttemptsRef.current += 1;
                setTimeout(setupWebSocket, RECONNECTION_DELAY);
            }
        };

        websocketRef.current = ws;
    }, [subscriptionData, fetchSubscriptionStatus]);

    useEffect(() => {
        fetchSubscriptionStatus();
        setupWebSocket();

        const setupPolling = () => {
            pollingTimeoutRef.current = setTimeout(() => {
                fetchSubscriptionStatus(true);
                setupPolling();
            }, POLLING_INTERVAL);
        };

        setupPolling();

        const handleFocus = () => {
            fetchSubscriptionStatus(true);
            // Only reconnect if the websocket is closed and we haven't exceeded max attempts
            if ((!websocketRef.current || websocketRef.current.readyState === WebSocket.CLOSED) &&
                reconnectionAttemptsRef.current < MAX_RECONNECTION_ATTEMPTS) {
                reconnectionAttemptsRef.current = 0; // Reset counter on manual reconnection
                setupWebSocket();
            }
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                // Optionally close the connection when the page is hidden
                if (websocketRef.current) {
                    websocketRef.current.close();
                }
            } else {
                handleFocus();
            }
        };

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            if (pollingTimeoutRef.current) {
                clearTimeout(pollingTimeoutRef.current);
            }
            if (websocketRef.current) {
                websocketRef.current.close();
            }
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchSubscriptionStatus, setupWebSocket]);

    // Rest of the component remains the same...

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