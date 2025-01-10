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
const MAX_RECONNECTION_ATTEMPTS = 5;
const INITIAL_RETRY_DELAY = 1000; // 1 second

const DashboardRouter = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const pollingTimeoutRef = useRef(null);
    const websocketRef = useRef(null);
    const reconnectionAttemptsRef = useRef(0);
    const reconnectionTimeoutRef = useRef(null);
    const isConnectingRef = useRef(false);

    const fetchSubscriptionStatus = useCallback(async (force = false) => {
        // ... (le code fetchSubscriptionStatus reste inchangé)
    }, []);

    const setupWebSocket = useCallback(() => {
        // Ne pas tenter de se reconnecter si une connexion est déjà en cours
        if (isConnectingRef.current) {
            return;
        }

        // Nettoyer les timeouts existants
        if (reconnectionTimeoutRef.current) {
            clearTimeout(reconnectionTimeoutRef.current);
            reconnectionTimeoutRef.current = null;
        }

        // Fermer la connexion existante si elle existe
        if (websocketRef.current) {
            websocketRef.current.close();
            websocketRef.current = null;
        }

        isConnectingRef.current = true;

        try {
            const ws = new WebSocket(WS_ENDPOINTS.TRIAL_EXPIRATION);
            
            ws.onopen = () => {
                console.log('WebSocket connected successfully');
                reconnectionAttemptsRef.current = 0;
                isConnectingRef.current = false;
            };

            ws.onclose = (event) => {
                console.log('WebSocket closed:', event.code, event.reason);
                isConnectingRef.current = false;
                websocketRef.current = null;

                // Ne pas tenter de reconnexion si la fermeture était intentionnelle
                if (!event.wasClean && document.hasFocus()) {
                    handleReconnection();
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                isConnectingRef.current = false;
                
                // Fermer explicitement la connexion en cas d'erreur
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
    }, [subscriptionData, fetchSubscriptionStatus]);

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
                reconnectionAttemptsRef.current = 0; // Réinitialiser le compteur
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