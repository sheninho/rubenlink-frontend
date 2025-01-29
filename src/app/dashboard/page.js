"use client";
import React from 'react';
import { useSubscription } from '../hooks/useSubscription';
import TrialDashboard from './TrialDashboard';
import ActiveDashboard from './ActiveDashboard';
import ExpiredDashboard from './ExpiredDashboard';

const DashboardRouter = () => {
    const { subscriptionData, loading, error } = useSubscription();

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

    switch (subscriptionData.status) {
        case 'trial':
            return (
                <TrialDashboard 
                    remainingDays={subscriptionData.remaining_days || 0}
                    trialStartDate={subscriptionData.trial_start_date}
                />
            );
        case 'active':
            return (
                <ActiveDashboard 
                    remainingDays={subscriptionData.remaining_days || 0}
                    subscriptionEndDate={subscriptionData.subscription_end_date}
                />
            );
        case 'expired':
            return (
                <ExpiredDashboard 
                    codesLimit={subscriptionData.codes_limit || 0}
                    subscriptionEndDate={subscriptionData.subscription_end_date}
                />
            );
        default:
            return null;
    }
};

export default DashboardRouter;