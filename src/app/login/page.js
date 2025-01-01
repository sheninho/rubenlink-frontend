"use client";
import React, { useState, useEffect } from 'react';
import { ArrowRight, Mail, Timer, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/app/services/authService';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('idle'); // 'idle', 'success', 'error'
    const [errorMessage, setErrorMessage] = useState('');
    const [countdown, setCountdown] = useState(0);
    const router = useRouter();

    const validateEmail = (email) => {
        const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return re.test(String(email).toLowerCase());
    };

    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [countdown]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setStatus('idle');

        if (!validateEmail(email)) {
            setErrorMessage("L'adresse email n'est pas valide");
            setStatus('error');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}login/`, { email });
            
            if (response.data.success) {
                setStatus('success');
            } else if (response.data.next_available_email_time) {
                const waitTimeInSeconds = Math.max(0, (new Date(response.data.next_available_email_time) - new Date()) / 1000);
                setCountdown(Math.round(waitTimeInSeconds));
                setErrorMessage(response.data.error || 'Veuillez attendre avant de demander un nouvel email');
                setStatus('error');
            }
        } catch (error) {
            setStatus('error');
            console.error(error);
            if (error.response?.status === 429) {
                const waitTimeInSeconds = Math.max(0, (new Date(error.response.data.next_available_email_time) - new Date()) / 1000);
                setCountdown(Math.round(waitTimeInSeconds));
                setErrorMessage(error.response.data.error);
            } else if (error.response?.data.action === 'register') {
                router.push('/signup');
            } else {
                setErrorMessage(error.response?.data?.error || "Une erreur s'est produite");
                // console.log(error.response.data.error);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="max-w-xl mx-auto mt-8">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>
                    
                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold mb-4">Ravi de vous revoir !</h1>
                            <p className="text-gray-600">Nous allons vous envoyer un lien pour vous connecter en toute sécurité</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                <div className="relative bg-white border-4 border-black rounded-xl flex overflow-hidden">
                                    <div className="p-3 bg-gray-100 border-r-4 border-black flex items-center">
                                        <Mail className="w-6 h-6" />
                                    </div>
                                    <input
                                        type="email"
                                        placeholder="Entrez votre adresse email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setErrorMessage('');
                                            setStatus('idle');
                                        }}
                                        disabled={isLoading || countdown > 0}
                                        className="flex-1 p-4 outline-none text-lg bg-transparent disabled:bg-gray-50"
                                    />
                                </div>
                            </div>

                            {/* Timer */}
                            {countdown > 0 && (
                                <div className="flex items-center gap-2 bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4">
                                    <Timer className="w-5 h-5 text-yellow-600" />
                                    <span>Prochain envoi possible dans : {formatTime(countdown)}</span>
                                </div>
                            )}

                            {/* Error Message */}
                            {status === 'error' && errorMessage && (
                                <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                                    <span className="text-red-600">{errorMessage}</span>
                                </div>
                            )}

                            {/* Success Message */}
                            {status === 'success' && (
                                <div className="flex items-start gap-2 bg-green-50 border-2 border-green-400 rounded-xl p-4">
                                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                                    <span className="text-green-600">Un email de connexion vous a été envoyé !</span>
                                </div>
                            )}

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <button
                                    type="submit"
                                    disabled={isLoading || countdown > 0}
                                    className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transform transition hover:-translate-y-1 flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:transform-none"
                                >
                                    {isLoading ? (
                                        "Envoi en cours..."
                                    ) : countdown > 0 ? (
                                        "Veuillez patienter"
                                    ) : (
                                        <>
                                            <ArrowRight className="w-6 h-6" />
                                            Recevoir mon lien magique
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Instructions après succès */}
                        {status === 'success' && (
                            <div className="mt-6 pt-6 border-t-4 border-dashed border-black">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-yellow-400 border-2 border-black"></div>
                                        <p>Vérifiez votre boîte mail et vos spams</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-cyan-400 border-2 border-black"></div>
                                        <p>Le lien est valable pendant 1 heure</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-pink-400 border-2 border-black"></div>
                                        <p>Un simple clic et vous serez connecté !</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 text-center text-sm text-gray-500">
                            Première visite ?{' '}
                            <button
                                onClick={() => router.push('/signup')}
                                className="text-violet-600 font-bold hover:underline"
                            >
                                Créez votre compte en quelques secondes
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LoginPage;