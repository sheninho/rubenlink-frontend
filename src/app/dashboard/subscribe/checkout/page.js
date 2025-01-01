"use client";
import React, { useState } from 'react';
import { CreditCard, Shield, ArrowRight, Check } from 'lucide-react';

const PaymentFlow = () => {
    const [step, setStep] = useState('payment'); // 'payment' ou 'success'

    const handleSubmit = (e) => {
        e.preventDefault();
        // Simulation du paiement
        setStep('success');
    };

    if (step === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 to-violet-500 p-4">
                <div className="max-w-md w-full">
                    <div className="relative">
                        <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>
                        <div className="bg-white rounded-3xl border-4 border-black p-6 md:p-8 text-center">
                            <div className="mb-6">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-black">
                                    <Check className="w-8 h-8 text-green-600" />
                                </div>
                                <h2 className="text-2xl font-bold mb-2">Bienvenue dans le Premium ! ✨</h2>
                                <p className="text-gray-600">Votre compte a été mis à niveau avec succès</p>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="relative">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                    <div className="bg-white rounded-xl border-4 border-black p-4">
                                        <p className="font-bold">Profitez dès maintenant de :</p>
                                        <ul className="mt-2 space-y-2 text-left">
                                            <li className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-yellow-400 border-2 border-black"></div>
                                                <span>100 codes</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-cyan-400 border-2 border-black"></div>
                                                <span>Statistiques avancées</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-pink-400 border-2 border-black"></div>
                                                <span>Support prioritaire</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                <a 
                                    href="/dashboard"
                                    className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transform transition hover:-translate-y-1 flex items-center justify-center gap-2 border-4 border-black"
                                >
                                    Aller au tableau de bord
                                    <ArrowRight className="w-5 h-5" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 to-violet-500 p-4">
            <div className="max-w-md w-full">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>
                    <div className="bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        {/* En-tête */}
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold mb-2">Plus qu&apos;une étape ! ✨</h2>
                            <p className="text-gray-600">Activez votre compte Premium</p>
                        </div>

                        {/* Récapitulatif */}
                        <div className="relative mb-8">
                            <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                            <div className="bg-white rounded-xl border-4 border-black p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="font-bold">Plan Premium</span>
                                    <span className="font-bold">9.99€/mois</span>
                                </div>
                                <div className="space-y-2 text-sm text-gray-600">
                                    <div className="flex items-center gap-2">
                                        <Check className="w-4 h-4" />
                                        <span>Codes illimités</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Check className="w-4 h-4" />
                                        <span>Statistiques avancées</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Formulaire de paiement */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <div className="bg-white rounded-xl border-4 border-black p-4 space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold mb-2">Numéro de carte</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                placeholder="4242 4242 4242 4242"
                                                className="w-full px-4 py-3 border-2 border-black rounded-lg"
                                            />
                                            <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold mb-2">Date d&apos;expiration</label>
                                            <input
                                                type="text"
                                                placeholder="MM/YY"
                                                className="w-full px-4 py-3 border-2 border-black rounded-lg"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold mb-2">CVC</label>
                                            <input
                                                type="text"
                                                placeholder="123"
                                                className="w-full px-4 py-3 border-2 border-black rounded-lg"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sécurité */}
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Shield className="w-4 h-4" />
                                <span>Paiement sécurisé via Stripe</span>
                            </div>

                            {/* Bouton de paiement */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10"></div>
                                <button
                                    type="submit"
                                    className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transform transition hover:-translate-y-1 flex items-center justify-center gap-2 border-4 border-black"
                                >
                                    Payer 9.99€/mois
                                </button>
                            </div>
                        </form>

                        {/* Garantie */}
                        <p className="mt-6 text-center text-sm text-gray-500">
                            Satisfait ou remboursé pendant 30 jours
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentFlow;