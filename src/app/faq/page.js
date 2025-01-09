"use client";
import React, { useState } from 'react';
import { Plus, Minus, MessageCircle, CreditCard, Lock, BarChart3, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

const FAQSection = ({ title, icon: Icon, questions }) => {
    const [openIndex, setOpenIndex] = useState(null);

    return (
        <div className="relative">
            <div className="absolute -top-3 -right-3 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
            <div className="bg-white rounded-2xl border-4 border-black p-4 md:p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-violet-500 rounded-full flex items-center justify-center border-4 border-black flex-shrink-0">
                        <Icon className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                </div>
                <div className="space-y-4">
                    {questions.map((q, index) => (
                        <div key={index} className="relative">
                            <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                            <div className="bg-white rounded-xl border-4 border-black">
                                <button
                                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                                    className="w-full flex items-center justify-between p-4 text-left font-bold 
                                        text-gray-900 active:bg-gray-50 transition-colors rounded-lg
                                        focus:outline-none"
                                    aria-expanded={openIndex === index}
                                    aria-controls={`faq-answer-${index}`}
                                >
                                    <span className="pr-8">{q.question}</span>
                                    {openIndex === index ? (
                                        <Minus className="w-5 h-5 flex-shrink-0 text-gray-900" />
                                    ) : (
                                        <Plus className="w-5 h-5 flex-shrink-0 text-gray-900" />
                                    )}
                                </button>
                                {openIndex === index && (
                                    <div 
                                        id={`faq-answer-${index}`}
                                        className="px-4 pb-4 text-gray-600 border-t-4 border-dashed border-black"
                                    >
                                        <p className="text-gray-900 whitespace-pre-wrap">{q.answer}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const FAQPage = () => {
    const router = useRouter();
    const faqData = {
        general: {
            title: "Questions générales",
            icon: MessageCircle,
            questions: [
                {
                    question: "Comment fonctionne le service ?",
                    answer: "Vous collez votre URL longue, nous générons un code court de 5 caractères. Partagez ce code dans vos vidéos TikTok et vos visiteurs seront automatiquement redirigés vers votre URL originale."
                },
                {
                    question: "Combien de Rubenlink puis-je créer ?",
                    answer: "Vous pouvez créer jusqu'à 100 Rubenlink actifs."
                }
            ]
        },
        security: {
            title: "Sécurité et Confidentialité",
            icon: Lock,
            questions: [
                {
                    question: "Mes données sont-elles sécurisées ?",
                    answer: "Oui, toutes vos données sont chiffrées et sécurisées. Nous utilisons les dernières technologies de sécurité pour protéger vos informations."
                },
                {
                    question: "Qui peut voir mes statistiques ?",
                    answer: "Seul vous avez accès à vos statistiques. Vos données ne sont jamais partagées avec des tiers."
                }
            ]
        },
        stats: {
            title: "Statistiques",
            icon: BarChart3,
            questions: [
                {
                    question: "Quelles statistiques sont disponibles ?",
                    answer: "Vous pouvez voir le nombre de clics, la localisation des visiteurs, les appareils utilisés, et les heures de pics d'utilisation."
                }
            ]
        },
        technical: {
            title: "Support Technique",
            icon: Zap,
            questions: [
                {
                    question: "Comment avoir de l'aide ?",
                    answer: "Vous pouvez nous contacter par email avec une réponse sous 24h."
                },
                {
                    question: "Que faire si un Rubenlink ne fonctionne pas ?",
                    answer: "Vérifiez que le Rubenlink est correctement saisi. En cas de problème, contactez notre support."
                }
            ]
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <div className="w-full max-w-4xl mx-auto">
                {/* En-tête */}
                <div className="text-center text-white mb-8 md:mb-12">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4">Questions fréquentes</h1>
                    <p className="text-lg md:text-xl">Tout ce que vous devez savoir sur notre service</p>
                </div>

                {/* Sections FAQ */}
                <div className="space-y-6">
                    {Object.entries(faqData).map(([key, section]) => (
                        <FAQSection
                            key={key}
                            title={section.title}
                            icon={section.icon}
                            questions={section.questions}
                        />
                    ))}
                </div>

                {/* Contact */}
                <div className="relative mt-8 md:mt-12">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-cyan-400 rounded-2xl -z-10"></div>
                    <div className="bg-black text-white rounded-2xl border-4 border-black p-6 text-center">
                        <p className="text-lg mb-4">Vous ne trouvez pas la réponse à votre question ?</p>
                        <button 
                            onClick={() => router.push("/contact")} 
                            className="bg-white text-gray-900 px-6 py-3 rounded-xl font-bold 
                                hover:bg-gray-100 transform transition hover:-translate-y-1
                                active:transform-none active:bg-gray-200"
                        >
                            Contactez-nous
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FAQPage;