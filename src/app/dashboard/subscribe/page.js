"use client";
import React, { useEffect, useState } from 'react';
import { Infinity, Zap, BarChart3, Clock, Sparkles } from 'lucide-react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';

const PremiumPage = () => {
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        // Récupérer l'utilisateur courant
        const getCurrentUser = async () => {
            try {
                const response = await axiosService.get(`${API_URL}get-current-user/`);
                console.log('Response:', response.data); // Pour le debug

                setUserId(response.data.id);
            } catch (error) {
                console.error('Erreur lors de la récupération de l\'utilisateur:', error);
                console.log('Error details:', {  // Pour le debug
                    url: `${API_URL}shop/get-current-user`,
                    status: error.response?.status,
                    data: error.response?.data
                });
            }
        };

        getCurrentUser();

        // Charger le script LemonSqueezy
        const script = document.createElement('script');
        script.src = 'https://app.lemonsqueezy.com/js/lemon.js';
        script.defer = true;
        document.body.appendChild(script);

        script.onload = () => {
            window.createLemonSqueezy().Setup({
                eventHandler: async (event) => {
                    switch (event) {
                        case 'CHECKOUT_OPENED':
                            console.log('Checkout ouvert');
                            break;
                        case 'CHECKOUT_CLOSED':
                            console.log('Checkout fermé');
                            break;
                        case 'CHECKOUT_COMPLETED':
                            console.log('Achat effectué !');
                            break;
                    }
                }
            });
        };

        return () => {
            document.body.removeChild(script);
        };
    }, [userId]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <div className="w-full max-w-4xl mx-auto">
                <div className="text-center text-white mb-12">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4">
                        Passez à la vitesse supérieure ✨
                    </h1>
                    <p className="text-lg md:text-xl">
                        Débloquez tout le potentiel de vos Rubenlink
                    </p>
                </div>

                <div className="container">
                    <div className="relative">
                        <div className="absolute -top-3 -right-3 w-full h-full bg-pink-400 rounded-3xl -z-10"></div>
                        <div className="relative bg-black text-white rounded-3xl border-4 border-black p-6 md:p-8">
                            {/* Badge "Offre limitée" */}
                            <div className="absolute -top-4 -right-4 bg-yellow-400 text-black px-4 py-1 
                                rounded-full font-bold transform rotate-12 border-2 border-black 
                                text-sm md:text-base">
                                Offre limitée !
                            </div>

                            <div className="text-center mb-8">
                                <h2 className="text-2xl font-bold mb-2">Premium</h2>
                                <p className="text-gray-400">Pour les pros</p>
                                <div className="mt-4 flex justify-center items-baseline gap-2">
                                    <span className="text-gray-400 line-through text-lg md:text-xl">14.99€</span>
                                    <span className="text-3xl md:text-4xl font-bold">9.99€</span>
                                    <span className="text-gray-400">/mois</span>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-1 bg-violet-500 rounded-full flex-shrink-0">
                                        <Clock className="w-4 h-4" />
                                    </div>
                                    <span className="text-gray-100">Jusqu&apos;à 100 Rubenlink</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-1 bg-violet-500 rounded-full flex-shrink-0">
                                        <BarChart3 className="w-4 h-4" />
                                    </div>
                                    <span className="text-gray-100">Statistiques avancées</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-1 bg-violet-500 rounded-full flex-shrink-0">
                                        <Zap className="w-4 h-4" />
                                    </div>
                                    <span className="text-gray-100">Modification des URLs</span>
                                </div>
                            </div>

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-gradient-to-r 
                                    from-yellow-400 to-yellow-300 rounded-xl -z-10 animate-pulse"></div>
                                <button
                                    data-lemon-checkout="656828"
                                    data-custom-data={JSON.stringify({ user_id: userId })}
                                    className="w-full bg-white text-gray-900 py-4 rounded-xl 
                                        font-bold hover:bg-gray-50 transform transition duration-300 
                                        hover:-translate-y-1 hover:shadow-xl border-4 border-black 
                                        disabled:opacity-50 disabled:cursor-not-allowed 
                                        flex items-center justify-center gap-2 text-lg
                                        active:transform-none active:bg-gray-100"
                                    disabled={!userId}
                                >
                                    Commencer maintenant
                                </button>
                                <p className="text-center text-sm text-gray-400 mt-3">
                                    Satisfait ou remboursé pendant 30 jours
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-white text-sm md:text-base">
                        Des questions ?{' '}
                        <a href="/faq" className="underline hover:text-gray-100 focus:text-gray-200 
                            active:text-gray-300 transition-colors">
                            Consultez notre FAQ
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PremiumPage;