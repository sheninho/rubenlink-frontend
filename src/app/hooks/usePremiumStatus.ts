"use client";
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_URL } from '@/app/services/authService';
import axiosService from '../services/axiosService';

interface AccountLimits {
    codesLimit: number;
    codeDurationDays: number;
}

interface PremiumStatus {
    isLoading: boolean;
    isPremium: boolean;
    accountLimits: AccountLimits;
    premiumExpiration: string | null;
    remainingDays: number | null;
    error: string | null;
}

export const usePremiumStatus = () => {
    const [data, setData] = useState<PremiumStatus>({
        isLoading: true,
        isPremium: false,
        accountLimits: {
            codesLimit: 10,
            codeDurationDays: 30
        },
        premiumExpiration: null,
        remainingDays: null,
        error: null
    });

    const fetchPremiumStatus = useCallback(async () => {
        try {
            setData(prev => ({ ...prev, isLoading: true, error: null }));

            const token = localStorage.getItem('accessToken');
            if (!token) {
                throw new Error("Token d'authentification non trouvé");
            }

            const response = await axiosService.get(`${API_URL}premium-status/`);

            if (response.data.success) {
                setData({
                    isLoading: false,
                    isPremium: response.data.is_premium,
                    accountLimits: {
                        codesLimit: response.data.account_limits.codes_limit,
                        codeDurationDays: response.data.account_limits.code_duration_days
                    },
                    premiumExpiration: response.data.premium_expiration,
                    remainingDays: response.data.remaining_days,
                    error: null
                });
            }
        } catch (error) {
            console.log(error);
            setData(prev => ({
                ...prev,
                isLoading: false,
                error: error.response?.data?.error || "Erreur lors de la récupération du statut premium"
            }));
        }
    }, []);

    useEffect(() => {
        fetchPremiumStatus();
    }, [fetchPremiumStatus]);

    return {
        ...data,
        refetch: fetchPremiumStatus
    };
};