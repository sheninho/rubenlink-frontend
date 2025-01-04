"use client";
import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { API_URL } from '@/app/services/authService';

const VerificationContent = () => {
    const [status, setStatus] = useState('verifying');
    const [errorMessage, setErrorMessage] = useState('');
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setStatus('error');
                setErrorMessage("Le lien de connexion n'est pas valide");
                return;
            }

            try {
                const response = await axios.post(`${API_URL}verify-token/`, { token });

                if (response.data.success) {
                    localStorage.setItem('accessToken', response.data.access_token);
                    localStorage.setItem('refreshToken', response.data.refresh_token);
                    await axios.post('/api/auth/set-cookies', {
                        accessToken: response.data.access_token,
                        refreshToken: response.data.refresh_token
                    });

                    setStatus('success');
                    setTimeout(() => router.push('/dashboard'), 1500);
                }
            } catch (error) {
                console.error(error);
                setStatus('error');
                setErrorMessage(error.response?.data?.error || "Une erreur s'est produite lors de la vérification");
            }
        };

        verifyToken();
    }, [token, router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="w-full max-w-xl mx-auto">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold mb-4 text-gray-900">
                                {status === 'verifying' && "✨ Vérification en cours..."}
                                {status === 'success' && "🎉 Connexion réussie !"}
                                {status === 'error' && "Oups ! Un problème est survenu"}
                            </h1>
                        </div>

                        <div className="space-y-6">
                            {status === 'verifying' && (
                                <div className="flex flex-col items-center gap-4 p-8">
                                    <Loader2 className="w-12 h-12 animate-spin text-violet-600" />
                                    <p className="text-gray-600 font-medium">Nous vérifions votre lien magique...</p>
                                </div>
                            )}

                            {status === 'success' && (
                                <div className="flex items-start gap-2 bg-green-50 border-2 border-green-400 rounded-xl p-4">
                                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="text-green-600 font-medium">Connexion réussie !</p>
                                        <p className="text-sm text-green-600/80">Redirection vers votre espace magique...</p>
                                    </div>
                                </div>
                            )}

                            {status === 'error' && (
                                <div className="space-y-4">
                                    <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                        <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                        <span className="text-red-600 flex-1">{errorMessage}</span>
                                    </div>
                                    
                                    <div className="relative">
                                        <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                        <button
                                            onClick={() => router.push('/login')}
                                            className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg 
                                                hover:bg-gray-800 transform transition hover:-translate-y-1 
                                                flex items-center justify-center gap-2 
                                                active:transform-none active:bg-gray-900"
                                        >
                                            <ArrowRight className="w-6 h-6 flex-shrink-0" />
                                            <span>Retour à la connexion</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const VerificationPage = () => {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 to-violet-500">
                <Loader2 className="w-12 h-12 animate-spin text-white" />
            </div>
        }>
            <VerificationContent />
        </Suspense>
    );
};

export default VerificationPage;