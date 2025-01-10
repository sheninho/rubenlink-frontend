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

const DashboardRouter = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pollingTimeoutRef = useRef(null);
    const websocketRef = useRef(null);

    const setupWebSocket = useCallback(() => {
        // Fermer la connexion existante si elle existe
        if (websocketRef.current) {
            websocketRef.current.close();
        }

        // Créer une nouvelle connexion WebSocket
        const ws = new WebSocket(WS_ENDPOINTS.TRIAL_EXPIRATION);

        ws.onopen = () => {
            console.log('WebSocket connected');
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'trial_expired') {
                    // Mettre à jour les données d'abonnement immédiatement
                    setSubscriptionData(prevData => ({
                        ...prevData,
                        status: 'expired',
                        trial_expired_at: data.data.trial_expired_at
                    }));

                    // Mettre à jour le cache local
                    localStorage.setItem(SUBSCRIPTION_STATUS_KEY, JSON.stringify({
                        ...subscriptionData,
                        status: 'expired',
                        trial_expired_at: data.data.trial_expired_at
                    }));

                    // Forcer un rechargement des données depuis le serveur
                    fetchSubscriptionStatus(true);
                }
            } catch (error) {
                console.error('Error parsing WebSocket message:', error);
            }
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        ws.onclose = () => {
            console.log('WebSocket disconnected');
            // Tentative de reconnexion après un délai
            // setTimeout(() => {
            //     if (document.hasFocus()) {
            //         setupWebSocket();
            //     }
            // }, 5000);
        };

        websocketRef.current = ws;
    }, [subscriptionData]);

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
            // Reconnecter le WebSocket si nécessaire
            if (!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN) {
                setupWebSocket();
            }
        };

        window.addEventListener('focus', handleFocus);

        return () => {
            if (pollingTimeoutRef.current) {
                clearTimeout(pollingTimeoutRef.current);
            }
            if (websocketRef.current) {
                websocketRef.current.close();
            }
            window.removeEventListener('focus', handleFocus);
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