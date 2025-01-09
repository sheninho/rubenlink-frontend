"use client";
import React from 'react';
import { Shield, Lock, Clock, Database, AlertTriangle, CreditCard } from 'lucide-react';

const TermsPage = () => {
    const sections = [
        {
            icon: Shield,
            title: "Conditions d'utilisation",
            content: [
                {
                    subtitle: "1. Acceptation des conditions",
                    text: "En utilisant notre service, vous acceptez d'être lié par ces conditions. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser le service."
                },
                {
                    subtitle: "2. Description du service",
                    text: "Notre service permet de créer des codes courts pour rediriger vers des URLs plus longues. Le service est fourni 'tel quel' et nous nous réservons le droit de le modifier à tout moment."
                },
                {
                    subtitle: "3. Utilisation acceptable",
                    text: "Vous vous engagez à ne pas utiliser le service pour surcharger nos systèmes"
                }
            ]
        },
        {
            icon: Lock,
            title: "Confidentialité et données",
            content: [
                {
                    subtitle: "1. Données collectées",
                    text: "Nous collectons :\n- Votre email\n- Les URLs partagées\n- Les statistiques de visite\n- L'utilisation du service"
                },
                {
                    subtitle: "2. Utilisation des données",
                    text: "Vos données sont utilisées pour :\n- Fournir le service\n- Améliorer l'expérience utilisateur\n- Envoyer des notifications importantes"
                }
            ]
        },
        {
            icon: Database,
            title: "Limites du service",
            content: [
                {
                    subtitle: "1. Limites",
                    text: "- Maximum de 100 liens\n- Taille maximale des URLs : 2048 caractères\n- Statistiques détaillées des clics\n- Gestion avancée des liens\n- Support réactif"
                },
                {
                    subtitle: "2. Garanties",
                    text: "Le service est fourni sans garantie de disponibilité continue. Nous nous efforçons de maintenir une disponibilité maximale."
                }
            ]
        },
        {
            icon: AlertTriangle,
            title: "Responsabilités",
            content: [
                {
                    subtitle: "1. Vos responsabilités",
                    text: "Vous êtes responsable :\n- Du contenu partagé via nos Rubenlink\n- De la sécurité de votre compte\n- Du respect des conditions"
                },
                {
                    subtitle: "2. Nos responsabilités",
                    text: "Nous nous engageons à :\n- Protéger vos données\n- Maintenir le service\n- Vous informer des changements importants"
                }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <div className="w-full max-w-4xl mx-auto">
                {/* En-tête */}
                <div className="text-center text-white mb-8 md:mb-12">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4">Conditions générales</h1>
                    <p className="text-lg md:text-xl">Dernière mise à jour : 30 avril 2024</p>
                </div>

                {/* Menu rapide */}
                <div className="relative mb-8 md:mb-12">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
                    <div className="bg-white rounded-2xl border-4 border-black p-4 md:p-6">
                        <h2 className="font-bold mb-4 text-gray-900">Navigation rapide :</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                            {sections.map((section, index) => (
                                <a
                                    key={index}
                                    href={`#section-${index}`}
                                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 
                                        active:bg-gray-100 text-gray-900 transition-colors"
                                >
                                    <section.icon className="w-4 h-4 flex-shrink-0" />
                                    <span>{section.title}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sections */}
                <div className="space-y-6 md:space-y-8">
                    {sections.map((section, index) => (
                        <div key={index} id={`section-${index}`} className="relative scroll-mt-4">
                            <div className="absolute -top-3 -right-3 w-full h-full bg-cyan-400 rounded-2xl -z-10"></div>
                            <div className="bg-white rounded-2xl border-4 border-black p-4 md:p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-2 bg-violet-500 rounded-full flex items-center justify-center 
                                        border-4 border-black flex-shrink-0">
                                        <section.icon className="w-5 h-5 text-white" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">{section.title}</h2>
                                </div>

                                <div className="space-y-4 md:space-y-6">
                                    {section.content.map((item, itemIndex) => (
                                        <div key={itemIndex} className="relative">
                                            <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                            <div className="bg-white rounded-xl border-4 border-black p-4">
                                                <h3 className="font-bold mb-2 text-gray-900">{item.subtitle}</h3>
                                                <p className="text-gray-900 whitespace-pre-line">{item.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="mt-8 md:mt-12 text-center">
                    <p className="text-white">
                        Des questions ?{' '}
                        <a 
                            href="/contact" 
                            className="underline hover:text-gray-100 active:text-gray-200 
                                transition-colors focus:outline-none focus:ring-2 
                                focus:ring-white focus:ring-opacity-50 rounded"
                        >
                            Contactez-nous
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default TermsPage;