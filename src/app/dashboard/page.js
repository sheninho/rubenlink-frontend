"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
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

    const fetchSubscriptionStatus = useCallback(async (force = false) => {
        // Vérifier le cache si ce n'est pas un rechargement forcé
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
                
                // Mettre à jour le cache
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

        // Configurer le polling
        const setupPolling = () => {
            pollingTimeoutRef.current = setTimeout(() => {
                fetchSubscriptionStatus(true);
                setupPolling();
            }, POLLING_INTERVAL);
        };

        setupPolling();

        // Gestionnaire de focus pour recharger les données quand l'utilisateur revient sur l'onglet
        const handleFocus = () => {
            fetchSubscriptionStatus(true);
        };

        window.addEventListener('focus', handleFocus);

        // Cleanup
        return () => {
            if (pollingTimeoutRef.current) {
                clearTimeout(pollingTimeoutRef.current);
            }
            window.removeEventListener('focus', handleFocus);
        };
    }, [fetchSubscriptionStatus]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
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
                codesLimit={subscriptionData.codes_limit || 0}
                trialStartDate={subscriptionData.trial_start_date}
            />
        ),
        active: (
            <ActiveDashboard 
                remainingDays={subscriptionData.remaining_days || 0}
                codesLimit={subscriptionData.codes_limit || 0}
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