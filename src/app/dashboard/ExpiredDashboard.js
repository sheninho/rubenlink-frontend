"use client";
import React, { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, ExternalLink, Sparkles, Home, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axiosService from '@/app/services/axiosService';
import axios from 'axios';
import { API_URL } from '@/app/services/authService';

const ExpiredDashboard = ({ codesLimit }) => {
    const router = useRouter();
    const accountLimits = codesLimit

    const [codes, setCodes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const handleLogout = async () => {
        try {
            // Supprimer les cookies via l'API
            await axios.post('/api/auth/logout');

            // Nettoyer le localStorage si nécessaire
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');

            // Redirection vers la page de connexion
            router.push('/login');
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        }
    };

    useEffect(() => {
        fetchCodes();
    }, [currentPage]);

    const fetchCodes = async () => {
        try {
            setIsLoading(true);
            const response = await axiosService.get(`${API_URL}codes/?page=${currentPage}`);
            if (response.data.success) {
                setCodes(response.data.data.codes);
                setTotalPages(response.data.data.pagination.total_pages);
            }
        } catch (error) {
            setError("Erreur lors du chargement des Rubenlink");
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (isoDate) => {
        return new Date(isoDate).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const getTimeAgo = (isoDate) => {
        if (!isoDate) return 'Jamais';
        const diff = new Date() - new Date(isoDate);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
        if (hours > 0) return `Il y a ${hours}h`;
        if (minutes > 0) return `Il y a ${minutes}min`;
        return "À l'instant";
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500">
            {/* Header */}
            <header className="sticky top-0 bg-violet-600 bg-opacity-95 backdrop-blur-sm border-b-4 border-black p-4 z-20">
                <div className="max-w-6xl mx-auto flex flex-col gap-4">
                    {/* Expired Banner */}
                    <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 p-4 rounded-lg w-full shadow-lg">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1 animate-pulse" />
                            <div className="flex-1">
                                <p className="text-red-700 font-bold text-base md:text-lg">
                                    Votre période d&apos;essai est expirée
                                </p>
                                <p className="text-red-600 text-sm md:text-base">
                                    Vos Rubenlink ne sont plus actifs. Souscrivez à un abonnement pour continuer à les utiliser.
                                </p>

                                <div className="relative group inline-block mt-4">

                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-400 rounded-xl blur-md group-hover:blur-lg transition-all duration-300 opacity-75" />                                    {/* <button
                                        onClick={() => router.push("/dashboard/subscribe")}
                                        className="relative px-6 py-3 bg-red-500 text-white rounded-xl font-bold 
                        transform transition-all duration-300
                        hover:bg-red-600 hover:-translate-y-1 
                        active:translate-y-0 active:bg-red-700
                        flex items-center gap-2 border-2 border-red-300
                        text-sm md:text-base"
                                    >
                                        <Sparkles className="w-5 h-5" />
                                        Souscrire maintenant
                                    </button> */}
                                    <button
                                        onClick={() => router.push("/dashboard/subscribe")}
                                        className="relative px-6 py-3 bg-blue-500 text-white rounded-xl font-bold 
                        transform transition-all duration-300
                        hover:bg-blue-600 hover:-translate-y-1 
                        active:translate-y-0 active:bg-blue-700
                        flex items-center gap-2 border-2 border-blue-300
                        text-sm md:text-base"
                                    >
                                        <Sparkles className="w-5 h-5" />
                                        Souscrire maintenant
                                    </button>

                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-white">
                                ✨ Mes Rubenlink
                            </h1>
                            {!isLoading &&
                                <p className="text-white text-sm opacity-90">
                                    {codes.length} / {accountLimits} Rubenlink créés
                                </p>
                            }
                        </div>

                        <div className="flex gap-3 justify-end">
                            {/* Boutons */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-green-400 rounded-xl -z-10" />
                                <button
                                    onClick={() => window.open("/", "_blank", 'noopener,noreferrer')}
                                    className="h-full px-4 py-2 md:py-3 bg-white text-gray-900 rounded-xl font-bold 
                                        hover:bg-gray-50 transform transition hover:-translate-y-1 
                                        flex items-center gap-2 border-4 border-black min-w-[90px]
                                        active:transform-none active:bg-gray-100"
                                >
                                    <Home className="w-5 h-5 flex-shrink-0" />
                                    <span className="hidden sm:inline">Accueil</span>
                                </button>
                            </div>

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10" />
                                <button
                                    onClick={handleLogout}
                                    className="h-full px-4 py-2 md:py-3 bg-white text-gray-900 rounded-xl font-bold 
                                        hover:bg-gray-50 transform transition hover:-translate-y-1 
                                        flex items-center gap-2 border-4 border-black min-w-[90px]
                                        active:transform-none active:bg-gray-100"
                                >
                                    <LogOut className="w-5 h-5 flex-shrink-0" />
                                    <span className="hidden sm:inline">Déconnexion</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="p-4 max-w-6xl mx-auto space-y-4">
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-lg">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-red-700 flex-1">{error}</p>
                        </div>
                    </div>
                )}

                {/* État vide */}
                {!isLoading && codes.length === 0 ? (
                    <div className="relative mt-8">
                        <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-2xl -z-10" />
                        <div className="bg-white rounded-2xl border-4 border-black p-6 md:p-8 text-center">
                            <div className="max-w-md mx-auto">
                                <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Sparkles className="w-8 h-8 text-violet-600" />
                                </div>
                                <h2 className="text-2xl font-bold mb-4 text-gray-900">
                                    Aucun Rubenlink créé
                                </h2>
                                <p className="text-gray-600 mb-8">
                                    Souscrivez à un abonnement pour commencer à créer des Rubenlink.
                                </p>
                                <div className="relative inline-block">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-red-400 rounded-xl -z-10" />
                                    <button
                                        onClick={() => router.push("/pricing")}
                                        className="bg-red-500 text-white px-6 py-3 rounded-xl font-bold 
                                            hover:bg-red-600 transform transition hover:-translate-y-1 
                                            border-4 border-black
                                            active:transform-none active:bg-red-700"
                                    >
                                        Voir les offres
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Liste des codes */}
                        <div className="opacity-50 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {codes.map((code) => (
                                <div key={code.code} className="relative">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-2xl -z-10" />
                                    <div className="bg-white rounded-2xl border-4 border-black p-4">
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-mono text-lg md:text-xl font-bold text-gray-900">
                                                        {code.code}
                                                    </span>
                                                </div>
                                                <p className="text-xs md:text-sm text-gray-500">
                                                    Créé le {formatDate(code.created_at)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="relative mb-4">
                                            <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-lg -z-10" />
                                            <div className="bg-white rounded-lg border-4 border-black p-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="truncate text-xs md:text-sm flex-1 text-gray-900">
                                                        {code.destination_url}
                                                    </p>
                                                    <a
                                                        href={code.destination_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-1.5 hover:bg-gray-100 active:bg-gray-200
                                                        rounded-lg transition-colors flex-shrink-0"
                                                        aria-label="Ouvrir le lien"
                                                    >
                                                        <ExternalLink className="w-4 h-4 text-gray-900" />
                                                    </a>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="relative">
                                                <div className="absolute -top-1.5 -right-1.5 w-full h-full bg-pink-400 rounded-lg -z-10" />
                                                <div className="bg-white rounded-lg border-4 border-black p-2 md:p-3">
                                                    <p className="text-xs text-gray-500 mb-1">Clics totaux</p>
                                                    <p className="text-base md:text-lg font-bold text-gray-900">
                                                        {code.total_clicks}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="relative">
                                                <div className="absolute -top-1.5 -right-1.5 w-full h-full bg-yellow-400 rounded-lg -z-10" />
                                                <div className="bg-white rounded-lg border-4 border-black p-2 md:p-3">
                                                    <p className="text-xs text-gray-500 mb-1">Dernier clic</p>
                                                    <p className="text-xs md:text-sm font-bold text-gray-900">
                                                        {getTimeAgo(code.last_click_at)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center gap-2 mt-6">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-10 h-10 rounded-lg border-4 border-black 
                                            flex items-center justify-center font-bold
                                            ${currentPage === i + 1
                                                ? 'bg-black text-white'
                                                : 'bg-white text-gray-900 hover:bg-gray-50 active:bg-gray-100'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
                {isLoading && (
                    <div className="flex justify-center p-8">
                        <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                )}
            </main>
        </div >
    );
};

export default ExpiredDashboard;