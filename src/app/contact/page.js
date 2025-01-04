"use client";
import React, { useState } from 'react';
import { Mail, MessageSquare, Clock, Send, ArrowRight } from 'lucide-react';

const ContactPage = () => {
    const [formData, setFormData] = useState({
        email: '',
        subject: '',
        message: ''
    });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        // Logique d'envoi du formulaire
    };

    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 to-violet-500 p-4">
                <div className="w-full max-w-md">
                    <div className="relative">
                        <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>
                        <div className="bg-white rounded-3xl border-4 border-black p-6 md:p-8 text-center">
                            <div className="mb-6">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 
                                    border-4 border-black">
                                    <Send className="w-8 h-8 text-green-600" />
                                </div>
                                <h2 className="text-2xl font-bold mb-2 text-gray-900">Message envoyé ! ✨</h2>
                                <p className="text-gray-600">Nous vous répondrons dans les plus brefs délais</p>
                            </div>

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                <button
                                    onClick={() => setSubmitted(false)}
                                    className="w-full bg-black text-white py-3 rounded-xl font-bold 
                                        hover:bg-gray-800 transform transition hover:-translate-y-1 
                                        flex items-center justify-center gap-2 border-4 border-black
                                        active:transform-none active:bg-gray-900"
                                >
                                    <span>Envoyer un autre message</span>
                                    <ArrowRight className="w-5 h-5 flex-shrink-0" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <div className="w-full max-w-4xl mx-auto">
                {/* En-tête */}
                <div className="text-center text-white mb-8 md:mb-12">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4">Contactez-nous !</h1>
                    <p className="text-lg md:text-xl">Notre équipe est là pour vous aider</p>
                </div>

                {/* Formulaire */}
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>
                    <div className="bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <h2 className="text-2xl font-bold mb-6 text-center text-gray-900">
                            Envoyez-nous un message ✨
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Email */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                <div className="relative bg-white border-4 border-black rounded-xl flex overflow-hidden">
                                    <div className="p-3 bg-gray-100 border-r-4 border-black flex items-center">
                                        <Mail className="w-6 h-6 text-gray-900" />
                                    </div>
                                    <input
                                        type="email"
                                        placeholder="votre@email.com"
                                        className="flex-1 p-4 outline-none bg-transparent text-gray-900 
                                            placeholder:text-gray-400"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Sujet */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <select
                                    className="w-full p-4 bg-white border-4 border-black rounded-xl 
                                        appearance-none text-gray-900"
                                    required
                                    value={formData.subject}
                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                >
                                    <option value="" className="text-gray-400">Sélectionnez un sujet</option>
                                    <option value="support">Support technique</option>
                                    <option value="feature">Suggestion</option>
                                    <option value="other">Autre</option>
                                </select>
                            </div>

                            {/* Message */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10"></div>
                                <textarea
                                    placeholder="Votre message..."
                                    className="w-full p-4 bg-white border-4 border-black rounded-xl 
                                        min-h-[150px] outline-none text-gray-900 placeholder:text-gray-400 resize-y"
                                    required
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                ></textarea>
                            </div>

                            {/* Bouton d'envoi */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                <button
                                    type="submit"
                                    className="w-full bg-black text-white py-4 rounded-xl font-bold 
                                        hover:bg-gray-800 transform transition hover:-translate-y-1 
                                        flex items-center justify-center gap-2 border-4 border-black
                                        active:transform-none active:bg-gray-900"
                                >
                                    <Send className="w-5 h-5 flex-shrink-0" />
                                    <span>Envoyer le message</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* FAQ Link */}
                <div className="mt-8 text-center">
                    <a 
                        href="/faq" 
                        className="text-white hover:text-gray-100 active:text-gray-200 
                            transition-colors focus:outline-none focus:ring-2 
                            focus:ring-white focus:ring-opacity-50 rounded"
                    >
                        Consultez aussi notre FAQ, vous y trouverez peut-être votre réponse !
                    </a>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;