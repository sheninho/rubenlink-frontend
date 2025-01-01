"use client";
import React, { useEffect, useState } from 'react';
import { Infinity, Zap, BarChart3, Clock, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { fastspringService } from '@/app/services/fastspringService';

const PremiumPage = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fastspringService.init().then(() => {
            fastspringService.setupHandlers((order) => {
                router.push('/dashboard');
            });
        }).catch((error) => {
            setError("Erreur lors de l'initialisation du système de paiement");
            console.error(error);
        });
    }, []);

    const handlePremiumSubscription = async () => {
        try {
            setIsLoading(true);
            setError(null);
            fastspringService.startCheckout('premium-monthly');
        } catch (error) {
            setError("Une erreur est survenue. Veuillez réessayer.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                {/* En-tête */}
                <div className="text-center text-white mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Passez à la vitesse supérieure ✨</h1>
                    <p className="text-xl">Débloquez tout le potentiel de vos codes magiques</p>
                </div>

                {/* Plans */}
                <div className="container">
                    {/* Plan Premium */}
                    <div className="relative">
                        <div className="absolute -top-3 -right-3 w-full h-full bg-pink-400 rounded-3xl -z-10"></div>
                        <div className="relative bg-black text-white rounded-3xl border-4 border-black p-6 md:p-8">

                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold mb-2">Premium</h2>
                                <p className="text-gray-400">Pour les pros</p>
                                <div className="mt-4">
                                    <span className="text-4xl font-bold">9.99€</span>
                                    <span className="text-gray-400">/mois</span>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-1 bg-violet-500 rounded-full">
                                        <Infinity className="w-4 h-4" />
                                    </div>
                                    <span>Codes illimités</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-1 bg-violet-500 rounded-full">
                                        <Clock className="w-4 h-4" />
                                    </div>
                                    <span>Jusqu&apos;à 100 codes</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-1 bg-violet-500 rounded-full">
                                        <BarChart3 className="w-4 h-4" />
                                    </div>
                                    <span>Statistiques avancées</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-1 bg-violet-500 rounded-full">
                                        <Zap className="w-4 h-4" />
                                    </div>
                                    <span>Modification des URLs</span>
                                </div>
                            </div>

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10"></div>
                                <button
                                    onClick={handlePremiumSubscription}
                                    disabled={isLoading}
                                    className="w-full bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-50 transform transition hover:-translate-y-1 border-4 border-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Chargement...
                                        </>
                                    ) : (
                                        "Passer au Premium"
                                    )}
                                </button>
                            </div>

                            {error && (
                                <div className="mt-4 text-red-400 text-sm text-center">
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* FAQ */}
                <div className="mt-8 text-center text-white">
                    <p>Des questions ? <a href="/faq" className="underline">Consultez notre FAQ</a></p>
                </div>
            </div>
        </div>
    );
};

export default PremiumPage;