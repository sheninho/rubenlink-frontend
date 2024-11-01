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
                    text: "Vous vous engagez à ne pas utiliser le service pour :\n- Partager du contenu illégal\n- Diffuser des malwares ou virus\n- Harceler d'autres utilisateurs\n- Surcharger nos systèmes"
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
            icon: CreditCard,
            title: "Conditions de paiement",
            content: [
                {
                    subtitle: "1. Abonnement Premium",
                    text: "L'abonnement Premium est facturé mensuellement. Le paiement est automatiquement renouvelé sauf annulation de votre part."
                },
                {
                    subtitle: "2. Remboursement",
                    text: "Nous proposons une garantie satisfait ou remboursé de 30 jours sur l'abonnement Premium."
                }
            ]
        },
        {
            icon: Clock,
            title: "Durée et résiliation",
            content: [
                {
                    subtitle: "1. Durée des codes",
                    text: "- Version gratuite : codes valides 30 jours\n- Version Premium : codes permanents"
                },
                {
                    subtitle: "2. Résiliation",
                    text: "Vous pouvez résilier votre compte à tout moment. La résiliation entraîne la suppression de vos codes après 30 jours."
                }
            ]
        },
        {
            icon: Database,
            title: "Limites et garanties",
            content: [
                {
                    subtitle: "1. Limites du service",
                    text: "- Version gratuite : 10 codes maximum\n- Taille maximale des URLs : 2048 caractères\n- Bande passante limitée"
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
                    text: "Vous êtes responsable :\n- Du contenu partagé via nos codes\n- De la sécurité de votre compte\n- Du respect des conditions"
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
            <div className="max-w-4xl mx-auto">
                {/* En-tête */}
                <div className="text-center text-white mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Conditions générales</h1>
                    <p className="text-xl">Dernière mise à jour : 30 avril 2024</p>
                </div>

                {/* Menu rapide */}
                <div className="relative mb-12">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
                    <div className="bg-white rounded-2xl border-4 border-black p-6">
                        <h2 className="font-bold mb-4">Navigation rapide :</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {sections.map((section, index) => (
                                <a
                                    key={index}
                                    href={`#section-${index}`}
                                    className="flex items-center gap-2 hover:text-violet-600 transition-colors"
                                >
                                    <section.icon className="w-4 h-4" />
                                    <span>{section.title}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sections */}
                <div className="space-y-8">
                    {sections.map((section, index) => (
                        <div key={index} id={`section-${index}`} className="relative">
                            <div className="absolute -top-3 -right-3 w-full h-full bg-cyan-400 rounded-2xl -z-10"></div>
                            <div className="bg-white rounded-2xl border-4 border-black p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-2 bg-violet-500 rounded-full flex items-center justify-center border-4 border-black">
                                        <section.icon className="w-5 h-5 text-white" />
                                    </div>
                                    <h2 className="text-xl font-bold">{section.title}</h2>
                                </div>

                                <div className="space-y-6">
                                    {section.content.map((item, itemIndex) => (
                                        <div key={itemIndex} className="relative">
                                            <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                            <div className="bg-white rounded-xl border-4 border-black p-4">
                                                <h3 className="font-bold mb-2">{item.subtitle}</h3>
                                                <p className="text-gray-600 whitespace-pre-line">{item.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="mt-12 text-center text-white">
                    <p>Des questions ? <a href="/contact" className="underline">Contactez-nous</a></p>
                </div>
            </div>
        </div>
    );
};

export default TermsPage;