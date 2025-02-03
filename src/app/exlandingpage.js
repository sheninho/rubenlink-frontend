import React, { useState, useEffect } from 'react';
import {
    ArrowRight,
    Mic,
    Loader2,
    AlertTriangle,
    CheckCircle2,
    FileText,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
import { useTranslations } from 'next-intl';

const LandingPage = () => {
    const router = useRouter();
    const t = useTranslations('HomePage');
    const [code, setCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Calcul direct de la progression (0 à 100) en fonction de la longueur du code
    const progress = (code.length / 5) * 100;

    // Vibrations quand on atteint 5 caractères (optionnel, selon navigateur)
    useEffect(() => {
        if (code.length === 5 && 'vibrate' in navigator) {
            navigator.vibrate(50);
        }
    }, [code]);

    // Message dynamique de progression
    const getProgressMessage = () => {
        switch (code.length) {
            case 0:
                return 'Entrez votre Rubenlink !';
            case 1:
                return 'Super début ! Encore 4...';
            case 2:
                return 'Vous y êtes presque !';
            case 3:
                return 'Plus que 2 caractères...';
            case 4:
                return 'Le dernier, vous pouvez le faire !';
            case 5:
                return "Parfait ! C'est parti !";
            default:
                return '';
        }
    };

    // Segments colorés de la progress bar
    const getProgressColors = () => {
        const colors = [
            'bg-violet-500',
            'bg-pink-500',
            'bg-yellow-500',
            'bg-cyan-500',
            'bg-green-500',
        ];
        return colors.map((color, index) => (
            <div
                key={index}
                className={`h-3 w-full first:rounded-l-full last:rounded-r-full transition-all duration-300 ${index < code.length ? color : 'bg-gray-200'
                    }`}
            />
        ));
    };

    // Soumission du formulaire
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!code.trim() || code.length < 5) return;

        setIsLoading(true);
        setError('');

        try {
            const response = await axiosService.get(
                `${API_URL}redirect/${code.trim()}/`
            );
            if (response.data.success) {
                // Ouvre le lien dans un nouvel onglet
                window.open(response.data.destination_url, '_blank', 'noopener,noreferrer');
            }
        } catch (err) {
            // Gestion améliorée de l'erreur
            if (!err.response) {
                setError("Impossible de joindre le serveur, réessayez plus tard.");
            } else {
                setError(err.response.data?.error || 'Code invalide ou expiré');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="max-w-xl mx-auto mt-8">
                {/* Card Principale */}
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <h1 className="relative">
                            <span className="block text-4xl font-bold mb-8 bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                                RubenLink
                            </span>
                            <span className="sr-only">RubenLink</span>
                        </h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                {/* Barre de progression */}
                                <div className="flex gap-1">{getProgressColors()}</div>

                                {/* Message de progression */}
                                <div className="text-center font-medium text-gray-600 h-6 transition-opacity duration-300">
                                    {getProgressMessage()}
                                </div>

                                {/* Champ texte pour le code */}
                                <div className="relative">
                                    <div
                                        className={`absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10 
                    transform transition-all duration-300 ${code.length === 5 ? 'scale-105' : ''}`}
                                    ></div>

                                    <label htmlFor="rubenlink-code" className="sr-only">
                                        Rubenlink Code
                                    </label>
                                    <input
                                        id="rubenlink-code"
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
                      transition-all duration-300 text-gray-900
                      ${code.length === 5 ? 'scale-105 font-bold' : ''}`}
                                        disabled={isLoading}
                                        style={{
                                            letterSpacing: `${0.5 + progress * 0.01}em`,
                                            transform: `scale(${1 + progress * 0.0002})`,
                                        }}
                                    />

                                    {/* Icône check quand le code est complet et valide */}
                                    {code.length === 5 && !error && !isLoading && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <CheckCircle2 className="w-6 h-6 text-green-500" />
                                        </div>
                                    )}
                                </div>

                                {/* Message d'erreur éventuel */}
                                {error && (
                                    <div className="flex items-center gap-2 text-red-600 text-sm justify-center animate-shake">
                                        <AlertTriangle className="w-4 h-4" />
                                        <span>{error}</span>
                                    </div>
                                )}
                            </div>

                            {/* Bouton principal de soumission */}
                            <button
                                type="submit"
                                disabled={isLoading || code.length < 5}
                                className={`w-full bg-black text-white py-4 rounded-xl font-bold text-lg 
                  hover:bg-gray-800 transform transition-all duration-300 
                  flex items-center justify-center gap-2 
                  disabled:bg-gray-700 disabled:cursor-not-allowed
                  ${code.length === 5 ? 'hover:-translate-y-1 shadow-lg' : ''}`}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                        Redirection...
                                    </>
                                ) : (
                                    <>
                                        <ArrowRight
                                            className={`w-6 h-6 transition-transform duration-300 ${code.length === 5 ? 'group-hover:translate-x-1' : ''
                                                }`}
                                        />
                                        {code.length === 5
                                            ? 'Go !!!'
                                            : 'Entrez le Rubenlink complet'}
                                    </>
                                )}
                            </button>

                            {/* Séparateur "ou" */}
                            <div className="relative text-center">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t-4 border-black border-dashed"></div>
                                </div>
                                <span className="relative bg-white px-4 text-lg font-bold text-gray-900">
                                    ou
                                </span>
                            </div>

                            {/* Bouton secondaire pour se créer un compte / tableau de bord */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <button
                                    type="button"
                                    onClick={() => router.push('/dashboard')}
                                    className="w-full bg-white border-4 border-black py-4 rounded-xl font-bold text-lg 
                    hover:bg-gray-50 transform transition hover:-translate-y-1 text-gray-900"
                                >
                                    Créer mon propre Rubenlink
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Section de présentation / mise en avant */}
                <div className="mt-12 space-y-6">
                    <div className="text-center text-white mb-8">
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">
                            Vous aussi, vous avez du mal à partager vos liens sur TikTok ?
                        </h2>
                        <p className="text-lg">
                            Bonne nouvelle : on a LA solution pour vous simplifier la vie.
                        </p>
                    </div>

                    <div className="relative">
                        <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                        <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                            <h3 className="text-2xl font-bold mb-6 text-center text-gray-900">
                                Transformez vos liens en codes courts de 5 caractères
                            </h3>

                            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center justify-center gap-3 text-sm">
                                    <span className="font-mono text-gray-500 truncate">
                                        shop.example.com/products/12345
                                    </span>
                                    <span className="font-mono text-gray-900 flex-shrink-0">
                                        devient
                                    </span>
                                    <span className="font-mono font-bold text-violet-600">
                                        R7K9M
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute -top-2 -left-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                        <div className="bg-white rounded-xl p-6 border-2 border-black">
                            <h3 className="font-bold text-lg mb-6 flex items-center justify-center gap-2 text-gray-900">
                                <span>2 façons de profiter de votre Rubenlink sur TikTok</span>
                            </h3>

                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="flex-shrink-0 h-12 w-12 bg-black rounded-full flex items-center justify-center text-white font-bold">
                                        1
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1 text-gray-900">
                                            Montrez le Rubenlink à l&apos;écran
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            Pour que vos viewers puissent facilement le voir et le
                                            retenir
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="flex-shrink-0 h-12 w-12 bg-black rounded-full flex items-center justify-center text-white font-bold">
                                        2
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1 text-gray-900">
                                            Partagez dans les commentaires
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            En réponse aux questions de vos viewers
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative mt-8">
                        <div className="absolute -top-3 -left-3 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
                        <div className="bg-black text-white rounded-2xl p-6 text-center border-4 border-black">
                            <h3 className="text-xl font-bold mb-2">
                                Boostez votre présence sur TikTok
                            </h3>
                            <div className="space-y-3 mb-6">
                                <p className="text-lg">
                                    Voici les fonctionnalités incluses avec RubenLink :
                                </p>
                                <ul className="text-sm space-y-2">
                                    <li>• Créez jusqu&apos;à 100 Rubenlink</li>
                                    <li>• Statistiques détaillées des clics</li>
                                    <li>• Gestion avancée de vos Rubenlink</li>
                                    <li>• Support réactif</li>
                                </ul>
                            </div>
                            <button
                                onClick={() => router.push('/login')}
                                className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-100 
                  transform transition hover:-translate-y-1"
                            >
                                Commencer gratuitement
                            </button>
                            <p className="text-sm mt-3 text-gray-400">
                                1 mois d&apos;essai gratuit sans engagement
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LandingPage;
