"use client";
import React from 'react';
import { Check, Sparkles, Infinity, Zap, BarChart3, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

const PremiumPage = () => {
    const router = useRouter();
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
                    {/* Plan Gratuit */}


                    {/* Plan Premium */}
                    <div className="relative">
                        <div className="absolute -top-3 -right-3 w-full h-full bg-pink-400 rounded-3xl -z-10"></div>
                        <div className="relative bg-black text-white rounded-3xl border-4 border-black p-6 md:p-8">
                            <div className="absolute -top-4 -right-4 bg-yellow-400 text-black font-bold px-4 py-1 rounded-full border-4 border-black">
                                Populaire
                            </div>

                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold mb-2">Premium</h2>
                                <p className="text-gray-400">Pour les pros</p>
                                <div className="mt-4">
                                    <span className="text-4xl font-bold">3.99€</span>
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
                                    <span>Codes permanents</span>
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
                                <button onClick={()=>router.push("/premium/checkout")} className="w-full bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-50 transform transition hover:-translate-y-1 border-4 border-black">
                                    Passer au Premium
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Fonctionnalités détaillées */}
                <div className="mt-16 relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-cyan-400 rounded-3xl -z-10"></div>
                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <h3 className="text-2xl font-bold mb-8 text-center">✨ Tout ce qui est inclus dans le Premium</h3>
                        
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-1 mt-1 bg-yellow-400 rounded-full">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">100 codes</h4>
                                        <p className="text-sm text-gray-600">Créez jusqu'à 100 codes</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="p-1 mt-1 bg-pink-400 rounded-full">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Codes permanents</h4>
                                        <p className="text-sm text-gray-600">Vos codes n'expirent jamais</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="p-1 mt-1 bg-cyan-400 rounded-full">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Statistiques avancées</h4>
                                        <p className="text-sm text-gray-600">Pays, appareils, heures de pics...</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-1 mt-1 bg-yellow-400 rounded-full">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">URLs modifiables</h4>
                                        <p className="text-sm text-gray-600">Changez vos URLs à tout moment</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="p-1 mt-1 bg-pink-400 rounded-full">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Support prioritaire</h4>
                                        <p className="text-sm text-gray-600">Réponse garantie sous 24h</p>
                                    </div>
                                </div>
                            </div>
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