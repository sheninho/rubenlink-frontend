"use client";
import React, { useState } from 'react';
import { Plus, Minus, MessageCircle, CreditCard, Lock, BarChart3, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

const FAQSection = ({ title, icon: Icon, questions }) => {
    const [openIndex, setOpenIndex] = useState(null);

    return (
        <div className="relative">
            <div className="absolute -top-3 -right-3 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
            <div className="bg-white rounded-2xl border-4 border-black p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-violet-500 rounded-full flex items-center justify-center border-4 border-black">
                        <Icon className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold">{title}</h2>
                </div>
                <div className="space-y-4">
                    {questions.map((q, index) => (
                        <div key={index} className="relative">
                            <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                            <div className="bg-white rounded-xl border-4 border-black">
                                <button
                                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                                    className="w-full flex items-center justify-between p-4 text-left font-bold"
                                >
                                    {q.question}
                                    {openIndex === index ? (
                                        <Minus className="w-5 h-5 flex-shrink-0" />
                                    ) : (
                                        <Plus className="w-5 h-5 flex-shrink-0" />
                                    )}
                                </button>
                                {openIndex === index && (
                                    <div className="px-4 pb-4 text-gray-600 border-t-4 border-dashed border-black">
                                        {q.answer}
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
                    answer: "Vous collez votre URL longue, nous générons un code court de 5 caractères. Partagez ce code et vos visiteurs seront automatiquement redirigés vers votre URL originale."
                },
                {
                    question: "Combien de codes puis-je créer ?",
                    answer: "En version gratuite, vous pouvez créer jusqu'à 10 codes actifs. En version Premium, vous avez un nombre illimité de codes."
                },
                {
                    question: "Mes codes expirent-ils ?",
                    answer: "En version gratuite, vos codes expirent après 30 jours. En version Premium, vos codes sont permanents et n'expirent jamais."
                }
            ]
        },
        premium: {
            title: "Premium et Facturation",
            icon: CreditCard,
            questions: [
                {
                    question: "Combien coûte l'abonnement Premium ?",
                    answer: "L'abonnement Premium coûte 9€ par mois. Vous pouvez annuler à tout moment."
                },
                {
                    question: "Y a-t-il un engagement ?",
                    answer: "Non, il n'y a aucun engagement. Vous pouvez annuler votre abonnement à tout moment et il restera actif jusqu'à la fin de la période payée."
                },
                {
                    question: "Proposez-vous une garantie ?",
                    answer: "Oui, nous proposons une garantie satisfait ou remboursé de 30 jours. Si vous n'êtes pas satisfait, nous vous remboursons intégralement."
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
            title: "Statistiques et Analytics",
            icon: BarChart3,
            questions: [
                {
                    question: "Quelles statistiques sont disponibles ?",
                    answer: "Vous pouvez voir le nombre de clics, la localisation des visiteurs, les appareils utilisés, et les heures de pics d'utilisation."
                },
                {
                    question: "Puis-je exporter mes données ?",
                    answer: "Oui, les utilisateurs Premium peuvent exporter toutes leurs statistiques au format CSV ou PDF."
                }
            ]
        },
        technical: {
            title: "Support Technique",
            icon: Zap,
            questions: [
                {
                    question: "Comment avoir de l'aide ?",
                    answer: "Vous pouvez nous contacter par email 24/7. Les utilisateurs Premium bénéficient d'un support prioritaire avec réponse garantie sous 24h."
                },
                {
                    question: "Que faire si un code ne fonctionne pas ?",
                    answer: "Vérifiez que le code n'a pas expiré et qu'il est correctement saisi. En cas de problème, contactez notre support."
                }
            ]
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                {/* En-tête */}
                <div className="text-center text-white mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Questions fréquentes</h1>
                    <p className="text-xl">Tout ce que vous devez savoir sur notre service</p>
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
                <div className="relative mt-12">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-cyan-400 rounded-2xl -z-10"></div>
                    <div className="bg-black text-white rounded-2xl border-4 border-black p-6 text-center">
                        <p className="text-lg mb-4">Vous ne trouvez pas la réponse à votre question ?</p>
                        <button onClick={()=>router.push("/contact")} className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transform transition hover:-translate-y-1">
                            Contactez-nous
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FAQPage;