"use client";
import React, { useState, useEffect } from 'react';
import { Mail, Sparkles, Timer, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { API_URL } from '@/services/api';

const AuthPage = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState({ type: '', content: '' });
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
        setMessage({ type: '', content: '' });
        
        const trimmedEmail = email.trim().toLowerCase();
        
        if (!validateEmail(trimmedEmail)) {
            setMessage({ 
                type: 'error', 
                content: "L'adresse email n'est pas valide" 
            });
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}/auth`, { 
                email: trimmedEmail 
            });

            if (response.data.success) {
                setStatus('success');
                // Sauvegarder l'email dans le localStorage pour la page de vérification
                localStorage.setItem('pendingAuthEmail', trimmedEmail);
                
                // Message personnalisé selon si c'est une connexion ou inscription
                setMessage({
                    type: 'success',
                    content: response.data.message || 'Un lien magique vient de vous être envoyé !'
                });
            }
        } catch (error) {
            setStatus('error');
            
            if (error.response?.status === 429) {
                const waitTimeInSeconds = Math.max(0, (new Date(error.response.data.next_available_email_time) - new Date()) / 1000);
                setCountdown(Math.round(waitTimeInSeconds));
            }
            
            setMessage({
                type: 'error',
                content: error.response?.data?.error || "Une erreur s'est produite"
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="w-full max-w-xl mx-auto">
                <div className="relative">
                    {/* Effet d'ombre décorative */}
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        {/* En-tête */}
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold mb-4">
                                {status === 'success' ? '🎉 Email envoyé !' : '✨ Bienvenue !'}
                            </h1>
                            <p className="text-gray-600">
                                {status === 'success' 
                                    ? 'Vérifiez votre boîte mail pour accéder à votre espace magique'
                                    : 'Connectez-vous ou inscrivez-vous en un clin d\'œil'}
                            </p>
                        </div>

                        {/* Formulaire */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Champ email avec effet décoratif */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                <div className="relative bg-white border-4 border-black rounded-xl flex overflow-hidden">
                                    <div className="p-3 bg-gray-100 border-r-4 border-black flex items-center">
                                        <Mail className="w-6 h-6" />
                                    </div>
                                    <input
                                        type="email"
                                        placeholder="Votre email magique"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setMessage({ type: '', content: '' });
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
                                    <span>Prochain envoi magique possible dans : {formatTime(countdown)}</span>
                                </div>
                            )}

                            {/* Message de succès ou d'erreur */}
                            {message.content && (
                                <div className={`flex items-start gap-2 ${
                                    message.type === 'success' 
                                        ? 'bg-green-50 border-2 border-green-400' 
                                        : 'bg-red-50 border-2 border-red-400'
                                } rounded-xl p-4`}>
                                    {message.type === 'success' 
                                        ? <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                                        : <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                                    }
                                    <span className={
                                        message.type === 'success' ? 'text-green-600' : 'text-red-600'
                                    }>
                                        {message.content}
                                    </span>
                                </div>
                            )}

                            {/* Bouton avec effet décoratif */}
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
                                            Recevoir mon lien magique
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Section des avantages */}
                        <div className="mt-8 pt-8 border-t-4 border-dashed border-black">
                            <h2 className="font-bold mb-4 text-lg">🎁 Les super pouvoirs inclus :</h2>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-yellow-400 border-2 border-black"></div>
                                    <p>Créez jusqu'à 100 liens magiques</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-cyan-400 border-2 border-black"></div>
                                    <p>Statistiques en temps réel</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-pink-400 border-2 border-black"></div>
                                    <p>Gestion intuitive de vos liens</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-violet-400 border-2 border-black"></div>
                                    <p>Support réactif et amical</p>
                                </div>
                            </div>
                        </div>

                        {/* Message de bas de page */}
                        {status === 'success' ? (
                            <div className="mt-6 bg-green-50 p-4 rounded-xl border-2 border-black">
                                <p className="text-center font-medium">
                                    🎉 Vérifiez vos emails pour continuer l'aventure !
                                </p>
                            </div>
                        ) : (
                            <div className="mt-6 bg-yellow-50 p-4 rounded-xl border-2 border-black">
                                <p className="text-center font-medium">
                                    🚀 En quelques secondes, accédez à votre espace magique !
                                </p>
                            </div>
                        )}

                        {/* Mentions légales */}
                        <div className="mt-6 text-center text-sm text-gray-500">
                            En utilisant ce service, vous acceptez nos{' '}
                            <a href="/conditions" className="underline hover:text-gray-700">
                                conditions magiques
                            </a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AuthPage;