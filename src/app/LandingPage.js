import React, { useState, useEffect } from 'react';
import { ArrowRight, Instagram, MessageSquare, Mic, Loader2, AlertTriangle, CheckCircle2, Camera, Video, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
import { FaSnapchatGhost } from 'react-icons/fa';
import { FaTiktok } from 'react-icons/fa';
import { FaWhatsapp } from 'react-icons/fa';

const LandingPage = () => {
    const router = useRouter();
    const [code, setCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);

    // Calculer la progression basée sur la longueur du code
    useEffect(() => {
        setProgress((code.length / 5) * 100);
    }, [code]);

    // Messages encourageants basés sur la progression
    const getProgressMessage = () => {
        switch (code.length) {
            case 0:
                return "Entrez votre code magique !";
            case 1:
                return "Super début ! Encore 4...";
            case 2:
                return "Vous y êtes presque !";
            case 3:
                return "Plus que 2 caractères...";
            case 4:
                return "Le dernier, vous pouvez le faire !";
            case 5:
                return "Parfait ! C'est parti !";
            default:
                return "";
        }
    };

    // Couleurs pour la progression
    const getProgressColors = () => {
        const colors = [
            'bg-violet-500',
            'bg-pink-500',
            'bg-yellow-500',
            'bg-cyan-500',
            'bg-green-500'
        ];
        return colors.map((color, index) => (
            <div
                key={index}
                className={`h-3 w-full first:rounded-l-full last:rounded-r-full transition-all duration-300 ${index < code.length ? color : 'bg-gray-200'
                    }`}
            />
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!code.trim() || code.length < 5) return;

        setIsLoading(true);
        setError('');

        try {
            const response = await axiosService.get(`${API_URL}redirect/${code.trim()}/`);

            if (response.data.success) {
                window.location.href = response.data.destination_url;
            }
        } catch (error) {
            setError(error.response?.data?.error || "Code invalide ou expiré");
        } finally {
            setIsLoading(false);
        }
    };

    // Effet de confetti lorsque le code est complet
    useEffect(() => {
        if (code.length === 5) {
            // Petite vibration si disponible
            if ('vibrate' in navigator) {
                navigator.vibrate(50);
            }
        }
    }, [code]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="max-w-xl mx-auto mt-8">
                {/* Card Principale */}
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                            SnapCode
                        </h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                {/* Barre de progression */}
                                <div className="flex gap-1">
                                    {getProgressColors()}
                                </div>

                                {/* Message de progression */}
                                <div className="text-center font-medium text-gray-600 h-6 transition-opacity duration-300">
                                    {getProgressMessage()}
                                </div>

                                {/* Zone de saisie avec effet */}
                                <div className="relative">
                                    <div className={`absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10 
                                        transform transition-all duration-300 ${code.length === 5 ? 'scale-105' : ''
                                        }`}></div>
                                    <input
                                        type="text"
                                        placeholder="Ex: R7K9M"
                                        value={code}
                                        onChange={(e) => {
                                            const value = e.target.value.toUpperCase();
                                            if (value.length <= 5) {
                                                setCode(value);
                                                setError('');
                                            }
                                        }}
                                        className={`w-full px-4 py-4 text-lg bg-white border-4 border-black rounded-xl 
                                            focus:outline-none uppercase disabled:bg-gray-50 text-center tracking-wider
                                            transition-all duration-300 ${code.length === 5 ? 'scale-105 font-bold' : ''
                                            }`}
                                        disabled={isLoading}
                                        style={{
                                            letterSpacing: `${0.5 + (progress * 0.01)}em`,
                                            transform: `scale(${1 + (progress * 0.0002)})`
                                        }}
                                    />

                                    {/* Indicateurs de statut */}
                                    {code.length === 5 && !error && !isLoading && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <CheckCircle2 className="w-6 h-6 text-green-500" />
                                        </div>
                                    )}
                                </div>

                                {/* Message d'erreur */}
                                {error && (
                                    <div className="flex items-center gap-2 text-red-600 text-sm justify-center animate-shake">
                                        <AlertTriangle className="w-4 h-4" />
                                        <span>{error}</span>
                                    </div>
                                )}
                            </div>

                            {/* Bouton de soumission */}
                            <button
                                type="submit"
                                disabled={isLoading || code.length < 5}
                                className={`w-full bg-black text-white py-4 rounded-xl font-bold text-lg 
                                    hover:bg-gray-800 transform transition-all duration-300 
                                    flex items-center justify-center gap-2 
                                    disabled:bg-gray-700 disabled:cursor-not-allowed ${code.length === 5 ? 'hover:-translate-y-1 shadow-lg' : ''
                                    }`}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                        Redirection...
                                    </>
                                ) : (
                                    <>
                                        <ArrowRight className={`w-6 h-6 transition-transform duration-300 ${code.length === 5 ? 'group-hover:translate-x-1' : ''
                                            }`} />
                                        {code.length === 5 ? "Go !!!" : "Entrez le code complet"}
                                    </>
                                )}
                            </button>

                            {/* Séparateur */}
                            <div className="relative text-center">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t-4 border-black border-dashed"></div>
                                </div>
                                <span className="relative bg-white px-4 text-lg font-bold">ou</span>
                            </div>

                            {/* Bouton de création */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <button
                                    type="button"
                                    onClick={() => router.push('/dashboard')}
                                    className="w-full bg-white border-4 border-black py-4 rounded-xl font-bold text-lg hover:bg-gray-50 transform transition hover:-translate-y-1"
                                >
                                    Créer mon propre code
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Arguments Clés */}
                <div className="mt-12 space-y-6">


                    {/* En-tête avec proposition de valeur claire */}
                    <div className="text-center text-white mb-8">
                        <h1 className="text-4xl md:text-5xl font-bold mb-4">
                            Vous aussi partagez vos liens là où c'est impossible
                        </h1>
                    </div>

                    {/* Card Principale avec démo visuelle */}
                    <div className="relative">
                        <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                        <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                            {/* En-tête */}
                            <h2 className="text-2xl font-bold mb-6 text-center">
                                Vos liens transformés en codes courts. Parfait pour <span className="text-violet-600">TikTok, SnapChat, Instagram.</span>
                            </h2>

                            {/* Exemple de transformation */}
                            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center justify-center gap-3 text-sm">
                                    <span className="font-mono text-gray-500 truncate">monsite.com/long-url</span>
                                    <span className="font-mono text-gray-950 flex-shrink-0" >devient</span>
                                    <span className="font-mono font-bold text-violet-600">R7K9M</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8">
                        <h2 className="text-xl font-bold text-white mb-4">Idéal pour</h2>

                        <div className="grid grid-cols-2 gap-3">
                            {/* Each grid item needs h-full on parent and content divs */}
                            <div className="relative h-full">
                                <div className="absolute -top-1 -left-1 w-full h-full bg-black rounded-lg -z-10" />
                                <div className="bg-white rounded-lg border-2 border-black p-3 space-y-1 h-full">
                                    <div className="flex items-center gap-2 pb-1">
                                        <FaTiktok className="w-5 h-5 text-black" />
                                        <span className="font-medium">TikTok</span>
                                    </div>
                                    <p className="text-sm text-gray-600 pl-7">Vidéos, bio, commentaires</p>
                                </div>
                            </div>

                            <div className="relative h-full">
                                <div className="absolute -top-1 -left-1 w-full h-full bg-yellow-300 rounded-lg -z-10" />
                                <div className="bg-white rounded-lg border-2 border-black p-3 space-y-1 h-full">
                                    <div className="flex items-center gap-2 pb-1">
                                        <FaSnapchatGhost className="w-5 h-5 text-yellow-400" />
                                        <span className="font-medium">SnapChat</span>
                                    </div>
                                    <p className="text-sm text-gray-600 pl-7">Stories, messages</p>
                                </div>
                            </div>

                            <div className="relative h-full">
                                <div className="absolute -top-1 -left-1 w-full h-full bg-pink-400 rounded-lg -z-10" />
                                <div className="bg-white rounded-lg border-2 border-black p-3 space-y-1 h-full">
                                    <div className="flex items-center gap-2 pb-1">
                                        <Instagram className="w-5 h-5 text-pink-500" />
                                        <span className="font-medium">Instagram</span>
                                    </div>
                                    <p className="text-sm text-gray-600 pl-7">Reels, Stories, bio, DM</p>
                                </div>
                            </div>

                            <div className="relative h-full">
                                <div className="absolute -top-1 -left-1 w-full h-full bg-cyan-400 rounded-lg -z-10" />
                                <div className="bg-white rounded-lg border-2 border-black p-3 space-y-1 h-full">
                                    <div className="flex items-center gap-2 pb-1">
                                        <Mic className="w-5 h-5 text-cyan-500" />
                                        <span className="font-medium">Communications</span>
                                    </div>
                                    <p className="text-sm text-gray-600 pl-7">Podcasts, conférences, musiques</p>
                                </div>
                            </div>

                            <div className="relative h-full">
                                <div className="absolute -top-1 -left-1 w-full h-full bg-yellow-400 rounded-lg -z-10" />
                                <div className="bg-white rounded-lg border-2 border-black p-3 space-y-1 h-full">
                                    <div className="flex items-center gap-2 pb-1">
                                        <FileText className="w-5 h-5 text-yellow-600" />
                                        <span className="font-medium">Support papier</span>
                                    </div>
                                    <p className="text-sm text-gray-600 pl-7">Flyers, cartes de visite, affiches</p>
                                </div>
                            </div>

                            <div className="relative h-full">
                                <div className="absolute -top-1 -left-1 w-full h-full bg-emerald-500 rounded-lg -z-10" />
                                <div className="bg-white rounded-lg border-2 border-black p-3 space-y-1 h-full">
                                    <div className="flex items-center gap-2 pb-1">
                                        <FaWhatsapp className="w-5 h-5 text-emerald-500" />
                                        <span className="font-medium">WhatsApp</span>
                                    </div>
                                    <p className="text-sm text-gray-600 pl-7">Statuts, groupes, messages</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CTA Premium */}
                    <div className="relative mt-8">
                        <div className="absolute -top-3 -left-3 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
                        <div className="bg-black text-white rounded-2xl p-6 text-center border-4 border-black">
                            <p className="text-lg mb-4">Version Premium - Codes permanents et stats détaillées</p>
                            <button
                                onClick={() => router.push('/premium')}
                                className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transform transition hover:-translate-y-1"
                            >
                                Essayer gratuitement
                            </button>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default LandingPage;