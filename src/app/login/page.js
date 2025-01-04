"use client";
import React, { useState, useEffect } from 'react';
import { ArrowRight, Mail, Timer, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '@/app/services/authService';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [countdown, setCountdown] = useState(0);
    const [isNewAccount, setIsNewAccount] = useState(false);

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
        setIsNewAccount(false);

        if (!validateEmail(email)) {
            setErrorMessage("L'adresse email n'est pas valide");
            setStatus('error');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}auth/`, { email });
            
            if (response.data.success) {
                setIsNewAccount(response.data.is_new_account);
                setStatus('success');
            }
            
            if (response.data.next_available_email_time) {
                const waitTimeInSeconds = Math.max(0, (new Date(response.data.next_available_email_time) - new Date()) / 1000);
                setCountdown(Math.round(waitTimeInSeconds));
            }
        } catch (error) {
            setStatus('error');
            console.error(error);
            if (error.response?.status === 429) {
                const waitTimeInSeconds = Math.max(0, (new Date(error.response.data.next_available_email_time) - new Date()) / 1000);
                setCountdown(Math.round(waitTimeInSeconds));
                setErrorMessage(error.response.data.error);
            } else {
                setErrorMessage(error.response?.data?.error || "Une erreur s'est produite");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="max-w-xl w-full mx-auto">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>
                    
                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold mb-4 text-gray-900">
                                {isNewAccount ? 'Créez votre compte' : 'Ravi de vous revoir !'}
                            </h1>
                            <p className="text-gray-600">Plus besoin de mot de passe ! Nous utilisons une connexion sécurisée par email.</p>
                            <p className="text-gray-500 mt-2">
                                {isNewAccount 
                                    ? "Entrez votre email ci-dessous pour créer votre compte."
                                    : "Entrez votre email ci-dessous pour recevoir votre lien de connexion."}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                <div className="relative bg-white border-4 border-black rounded-xl flex overflow-hidden">
                                    <div className="p-3 bg-gray-100 border-r-4 border-black flex items-center">
                                        <Mail className="w-6 h-6 text-gray-900" />
                                    </div>
                                    <input
                                        type="email"
                                        placeholder="Adresse email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setErrorMessage('');
                                            setStatus('idle');
                                        }}
                                        disabled={isLoading || countdown > 0}
                                        className="flex-1 p-4 outline-none text-lg bg-transparent disabled:bg-gray-50 text-gray-900 placeholder-gray-400"
                                    />
                                </div>
                            </div>

                            {countdown > 0 && (
                                <div className="flex items-center gap-2 bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4">
                                    <Timer className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                                    <span className="text-gray-900">Prochain envoi possible dans : {formatTime(countdown)}</span>
                                </div>
                            )}

                            {status === 'error' && errorMessage && (
                                <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-red-600">{errorMessage}</span>
                                </div>
                            )}

                            {status === 'success' && (
                                <div className="flex items-start gap-2 bg-green-50 border-2 border-green-400 rounded-xl p-4">
                                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="text-green-600">Email envoyé avec succès !</p>
                                        <p className="text-green-600/80 text-sm mt-1">
                                            {isNewAccount 
                                                ? "L'email d'activation arrivera dans quelques instants."
                                                : "Le lien de connexion arrivera dans quelques instants."}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <button
                                    type="submit"
                                    disabled={isLoading || countdown > 0}
                                    className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg 
                                        hover:bg-gray-800 transform transition hover:-translate-y-1 
                                        flex items-center justify-center gap-2 
                                        disabled:bg-gray-300 disabled:transform-none disabled:text-gray-500"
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

                        {status === 'success' && (
                            <div className="mt-6 pt-6 border-t-4 border-dashed border-black">
                                <h3 className="font-bold mb-4 text-gray-900">Prochaines étapes :</h3>
                                <div className="space-y-3">
                                    <div className="flex items-start gap-2">
                                        <div className="w-6 h-6 rounded-full bg-yellow-400 border-2 border-black flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="font-bold text-gray-900">1</span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">Consultez votre boîte mail</p>
                                            <p className="text-sm text-gray-600">Pensez à vérifier vos spams si vous ne trouvez pas l&apos;email</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <div className="w-6 h-6 rounded-full bg-cyan-400 border-2 border-black flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="font-bold text-gray-900">2</span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">Cliquez sur le lien reçu</p>
                                            <p className="text-sm text-gray-600">
                                                {isNewAccount 
                                                    ? "Pour activer votre compte"
                                                    : "Valable pendant 1 heure pour votre sécurité"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <div className="w-6 h-6 rounded-full bg-pink-400 border-2 border-black flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="font-bold text-gray-900">3</span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {isNewAccount ? 'Commencez à utiliser votre compte' : 'Accédez à votre compte'}
                                            </p>
                                            <p className="text-sm text-gray-600">Vous serez automatiquement connecté</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LoginPage;