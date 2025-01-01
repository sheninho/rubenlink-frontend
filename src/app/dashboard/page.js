"use client";
import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
import withAuth from '../hoc/authRequired';
import TrialDashboard from './TrialDashboard';
import ActiveDashboard from './ActiveDashboard';
import ExpiredDashboard from './ExpiredDashboard';

const DashboardRouter = () => {
    const [subscriptionData, setSubscriptionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSubscriptionStatus = async () => {
            try {
                setLoading(true);
                const response = await axiosService.get(`${API_URL}subscription/status/`);
                
                if (response.data?.success && response.data?.data?.subscription) {
                    setSubscriptionData(response.data.data.subscription);
                    console.log(response.data.data.subscription)
                } else {
                    throw new Error('Invalid subscription data format');
                }
            } catch (error) {
                console.error('Subscription loading error:', error);
                setError("Erreur lors du chargement du statut de l'abonnement");
            } finally {
                setLoading(false);
            }
        };

        fetchSubscriptionStatus();
    }, []);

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

    // Vérification des propriétés requises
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

    // Utiliser un objet pour mapper les statuts aux composants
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

    // Retourner le composant correspondant au statut
    return dashboardComponents[subscriptionData.status] || null;
};

export default DashboardRouter;