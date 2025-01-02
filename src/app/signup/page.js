"use client";
import React, { useState, useEffect } from 'react';
import { ArrowRight, Mail, Sparkles, Timer, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/app/services/authService';

const SignupPage = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [countdown, setCountdown] = useState(0);
    const router = useRouter();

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

    const validateEmail = (email) => {
        const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return re.test(String(email).toLowerCase());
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
            const response = await axios.post(`${API_URL}register/`, { email });

            if (response.data.success) {
                setStatus('success');
            } else if (response.data.next_available_email_time) {
                const waitTimeInSeconds = Math.max(0, (new Date(response.data.next_available_email_time) - new Date()) / 1000);
                setCountdown(Math.round(waitTimeInSeconds));
                setErrorMessage(response.data.message || 'Veuillez attendre avant de demander un nouvel email');
                setStatus('error');
            }
        } catch (error) {
            console.error(error.response.data.error)
            setStatus('error');
            if (error.response?.status === 429) {
                const waitTimeInSeconds = Math.max(0, (new Date(error.response.data.next_available_email_time) - new Date()) / 1000);
                setCountdown(Math.round(waitTimeInSeconds));
                setErrorMessage(error.response.data.error);
            } else if (error.response?.data?.action === 'login') {
                setErrorMessage("Un compte existe déjà avec cette adresse email");
            } else {
                setErrorMessage(error.response?.data?.error || "Une erreur s'est produite");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="max-w-xl mx-auto">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold mb-4">Bienvenue dans l&apos;aventure ! ✨</h1>
                            <p className="text-gray-600">Rejoignez-nous en quelques secondes, c&apos;est magique !</p>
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
                                        placeholder="Votre super email ici !"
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
                                    <span>Prochain envoi magique possible dans : {formatTime(countdown)} ✨</span>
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
                                    <span className="text-green-600">✨ Email magique envoyé ! Vérifiez votre boîte mail !</span>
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
                                        "Magie en cours..."
                                    ) : countdown > 0 ? (
                                        "Recharge des pouvoirs en cours..."
                                    ) : (
                                        <>
                                            <Sparkles className="w-6 h-6" />
                                            C&apos;est parti pour l&apos;aventure !
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        <div className="mt-6 text-center text-sm text-gray-500">
                            Vous avez déjà un compte ?{' '}
                            <button
                                onClick={() => router.push('/login')}
                                className="text-violet-600 font-bold hover:underline"
                                type="button"
                            >
                                Se connecter
                            </button>
                        </div>

                        {/* Plan gratuit */}
                        <div className="mt-8 pt-8 border-t-4 border-dashed border-black">
                            <h2 className="font-bold mb-4 text-lg">🎁 Les avantages inclus :</h2>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-yellow-400 border-2 border-black"></div>
                                    <p>Créez jusqu&apos;à 100 liens</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-cyan-400 border-2 border-black"></div>
                                    <p>Statistiques détaillées des clics</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-pink-400 border-2 border-black"></div>
                                    <p>Gestion avancée de vos liens</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-violet-400 border-2 border-black"></div>
                                    <p>Support réactif</p>
                                </div>
                            </div>
                        </div>

                        {status === 'success' ? (
                            <div className="mt-6 bg-green-50 p-4 rounded-xl border-2 border-black">
                                <p className="text-center font-medium">
                                    🎉 Presque fini ! Vérifiez vos emails pour activer votre compte magique !
                                </p>
                            </div>
                        ) : (
                            <div className="mt-6 bg-yellow-50 p-4 rounded-xl border-2 border-black">
                                <p className="text-center font-medium">
                                    🚀 En 2 minutes chrono, vous serez prêt à créer votre premier code !
                                </p>
                            </div>
                        )}

                        <div className="mt-6 text-center text-sm text-gray-500">
                            En rejoignant l&apos;aventure, vous acceptez nos{' '}
                            <a href="/conditions" className="underline hover:text-gray-700">conditions magiques</a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SignupPage;