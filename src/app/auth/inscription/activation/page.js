"use client";
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { API_URL } from '@/app/services/authService';
import CircularProgress from '@mui/material/CircularProgress';

export default function ActivationPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [status, setStatus] = useState('loading');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const activateAccount = async () => {
            if (!token) {
                setStatus('error');
                setErrorMessage('Token manquant. Impossible d\'activer le compte.');
                return;
            }

            try {
                const response = await axios.post(`${API_URL}activate-profile/`, {
                    token: token
                });

                if (response.data.success) {
                    // Stockage des tokens dans le localStorage
                    localStorage.setItem('accessToken', response.data.access_token);
                    localStorage.setItem('refreshToken', response.data.refresh_token);
                    localStorage.setItem('user', JSON.stringify(response.data.user));

                    setStatus('success');
                    // Redirection après 2 secondes
                    setTimeout(() => {
                        router.push('/');
                    }, 2000);
                } else {
                    setStatus('error');
                    setErrorMessage(response.data.error || 'Une erreur est survenue lors de l\'activation.');
                }
            } catch (error) {
                console.error(error)
                setStatus('error');
                if (error.response) {
                    setErrorMessage(error.response.data.error || 'Erreur lors de l\'activation du compte.');
                } else if (error.request) {
                    setErrorMessage('Aucune réponse reçue du serveur. Veuillez vérifier votre connexion.');
                } else {
                    setErrorMessage('Une erreur est survenue lors de l\'activation du compte.');
                }
            }
        };

        activateAccount();
    }, [token, router]);

    const renderContent = () => {
        switch (status) {
            case 'loading':
                return (
                    <div className="flex flex-col items-center space-y-4">
                        <CircularProgress size={48} />
                        <p className="text-gray-600">Activation de votre compte en cours...</p>
                    </div>
                );

            case 'success':
                return (
                    <div className="bg-green-100 border-l-4 border-green-500 p-4">
                        <div className="flex">
                            <svg
                                className="h-6 w-6 text-green-500 mr-2"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path d="M5 13l4 4L19 7" />
                            </svg>
                            <div>
                                <p className="text-green-700">Compte activé avec succès !</p>
                                <p className="text-sm text-green-600">Redirection en cours...</p>
                            </div>
                        </div>
                    </div>
                );

            case 'error':
                return (
                    <div className="bg-red-100 border-l-4 border-red-500 p-4">
                        <div className="flex">
                            <svg
                                className="h-6 w-6 text-red-500 mr-2"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <p className="text-red-700">{errorMessage}</p>
                                <button
                                    onClick={() => router.push('/auth/inscription')}
                                    className="mt-2 text-red-600 hover:text-red-800 font-medium"
                                >
                                    Retour à l'inscription
                                </button>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <h1 className="text-3xl font-bold text-center text-gray-900">
                    Activation du compte
                </h1>
                <div className="mt-8">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}