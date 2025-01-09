"use client";
import React, { useEffect, useState } from 'react';
import { Plus, Home, Trash2, Edit, Copy, ExternalLink, AlertTriangle, Sparkles, Loader2, LogOut, Crown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axiosService from '@/app/services/axiosService';
import axios from 'axios';
import { API_URL } from '@/app/services/authService';
import DeleteModal from './DeleteModal';
import CreateModal from './CreateModal';
import EditModal from './EditModal';

const TrialDashboard = ({ remainingDays, codesLimit }) => {
    const router = useRouter();
    const accountLimits = {
        codesLimit: 100
    };

    const [codes, setCodes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [copySuccess, setCopySuccess] = useState(null);
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        codeToDelete: null
    });
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editModal, setEditModal] = useState({
        isOpen: false,
        code: null,
        initialUrl: ''
    });

    useEffect(() => {
        fetchCodes();
    }, [currentPage]);

    const handleLogout = async () => {
        try {
            await axios.post('/api/auth/logout');
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            router.push('/login');
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        }
    };

    const fetchCodes = async () => {
        try {
            setIsLoading(true);
            const response = await axiosService.get(`${API_URL}codes/?page=${currentPage}`);
            if (response.data.success) {
                setCodes(response.data.data.codes);
                setTotalPages(response.data.data.pagination.total_pages);
            }
        } catch (error) {
            setError("Erreur lors du chargement des codes");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (code) => {
        setEditModal({
            isOpen: true,
            code: code.code,
            initialUrl: code.destination_url
        });
    };

    const handleUpdateSuccess = (code, newUrl) => {
        setCodes(codes.map(c =>
            c.code === code
                ? { ...c, destination_url: newUrl }
                : c
        ));
    };

    const openDeleteModal = (code) => {
        setDeleteModal({ isOpen: true, codeToDelete: code });
    };

    const handleDeleteSuccess = (deletedCode) => {
        setCodes(codes.filter(c => c.code !== deletedCode));
    };

    const copyToClipboard = async (code) => {
        try {
            await navigator.clipboard.writeText(`RubenLink.com:${code}`);
            setCopySuccess(code);
            setTimeout(() => setCopySuccess(null), 2000);
        } catch (err) {
            setError("Impossible de copier le code");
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

    const canCreateNewCode = codes.length < accountLimits.codesLimit;

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500">
            {/* Header */}
            <header className="sticky top-0 bg-violet-600 bg-opacity-95 backdrop-blur-sm border-b-4 border-black 
                p-4 z-20">
                <div className="max-w-6xl mx-auto flex flex-col gap-4">
                    {/* Trial Banner avec bouton de paiement */}
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 p-4 rounded-lg w-full shadow-lg">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-start gap-3 w-full sm:w-auto">
                                <AlertTriangle className="w-6 h-6 text-blue-500 flex-shrink-0 mt-0.5 animate-pulse" />
                                <div>
                                    <p className="text-blue-700 font-bold text-base md:text-lg">
                                        Période d&apos;essai en cours
                                    </p>
                                    <p className="text-blue-600 text-sm md:text-base">
                                        Il vous reste {remainingDays} jour{remainingDays > 1 ? 's' : ''} d&apos;essai
                                    </p>
                                </div>
                            </div>

                            <div className="relative group w-full sm:w-auto">
                                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 rounded-xl blur-md group-hover:blur-xl transition-all duration-300 opacity-75" />
                                <button
                                    onClick={() => router.push('/dashboard/subscribe')}
                                    className="relative w-full sm:w-auto px-6 py-3 bg-black text-white rounded-xl font-bold 
                          transform transition-all duration-300
                          hover:bg-gray-900 hover:-translate-y-1 
                          active:translate-y-0
                          flex items-center justify-center gap-2 border-2 border-yellow-400"
                                >
                                    <Crown className="w-5 h-5 text-yellow-400 animate-bounce" />
                                    <span className="text-base md:text-lg">
                                        <span className="hidden sm:inline">Passez Premium</span>
                                        <span className="sm:hidden">Premium</span>
                                    </span>
                                    <Sparkles className="w-5 h-5 text-yellow-400" />
                                </button>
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
                                    {codes.length} / 100 Rubenlink créés
                                </p>
                            }
                        </div>

                        <div className="flex gap-3 justify-end">
                            {/* Bouton de création */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10" />
                                <button
                                    onClick={() => setIsCreateModalOpen(true)}
                                    disabled={codes.length >= 100}
                                    className="h-full px-4 py-2 md:py-3 bg-black text-white rounded-xl font-bold 
                                        hover:bg-gray-800 transform transition hover:-translate-y-1 
                                        flex items-center gap-2 border-4 border-black min-w-[90px]
                                        active:transform-none active:bg-gray-900
                                        disabled:opacity-50 disabled:cursor-not-allowed 
                                        disabled:hover:transform-none"
                                >
                                    <Plus className="w-5 h-5 flex-shrink-0" />
                                    <span className="hidden sm:inline">Créer</span>
                                </button>
                            </div>

                            {/* Bouton d'accueil */}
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

                            {/* Bouton de déconnexion */}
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

            {/* Main Content */}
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
                                <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center 
                                    mx-auto mb-6">
                                    <Sparkles className="w-8 h-8 text-violet-600" />
                                </div>

                                <h2 className="text-2xl font-bold mb-4 text-gray-900">
                                    Créez votre premier Rubenlink !
                                </h2>

                                <p className="text-gray-600 mb-8">
                                    Transformez vos liens en codes courts et élégants.
                                    Suivez leurs statistiques et gérez-les facilement.
                                </p>

                                <div className="relative inline-block">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10" />
                                    <button
                                        onClick={() => setIsCreateModalOpen(true)}
                                        className="bg-black text-white px-6 py-4 rounded-xl font-bold 
                                            hover:bg-gray-800 transform transition hover:-translate-y-1 
                                            flex items-center justify-center gap-2 border-4 border-black
                                            active:transform-none active:bg-gray-900"
                                    >
                                        <Plus className="w-5 h-5 flex-shrink-0" />
                                        <span>Créer mon premier Rubenlink</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {!canCreateNewCode && (
                            <div className="bg-orange-100 border-l-4 border-orange-500 p-4 rounded-lg">
                                <div className="flex items-start gap-2">
                                    <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                                    <p className="text-orange-700 flex-1">
                                        Vous avez atteint votre limite de 100 Rubenlink.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Liste des codes */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                            {codes.map((code) => (
                                <div key={code.code} className="relative">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-2xl -z-10" />
                                    <div className="bg-white rounded-2xl border-4 border-black p-4">
                                        {/* Le contenu interne reste le même */}
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-mono text-lg md:text-xl font-bold text-gray-900">
                                                        {code.code}
                                                    </span>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => copyToClipboard(code.code)}
                                                            className="p-2 hover:bg-gray-100 active:bg-gray-200 
                                        rounded-lg transition relative"
                                                        >
                                                            <Copy className="w-4 h-4 text-gray-900" />
                                                            {copySuccess === code.code && (
                                                                <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 
                                            bg-black text-white text-xs py-1 px-2 rounded">
                                                                    Copié !
                                                                </span>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="text-xs md:text-sm text-gray-500">
                                                    Créé le {formatDate(code.created_at)}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openDeleteModal(code.code)}
                                                    className="p-2 hover:bg-red-50 active:bg-red-100 
                                text-red-500 rounded-lg transition-colors"
                                                    aria-label="Supprimer le code"
                                                >
                                                    <Trash2 className="w-4 md:w-5 h-4 md:h-5" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="relative mb-4">
                                            <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-lg -z-10" />
                                            <div className="bg-white rounded-lg border-4 border-black p-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="truncate text-xs md:text-sm flex-1 text-gray-900">
                                                        {code.destination_url}
                                                    </p>
                                                    <div className="flex gap-1 flex-shrink-0">
                                                        <button
                                                            onClick={() => handleEdit(code)}
                                                            className="p-1.5 md:p-2 hover:bg-gray-100 active:bg-gray-200 
                                        rounded-lg transition-colors"
                                                            aria-label="Modifier l'URL"
                                                        >
                                                            <Edit className="w-4 h-4 text-gray-900" />
                                                        </button>
                                                        < a
                                                            href={code.destination_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="p-1.5 md:p-2 hover:bg-gray-100 active:bg-gray-200 
                                        rounded-lg transition-colors"
                                                            aria-label="Ouvrir le lien"
                                                        >
                                                            <ExternalLink className="w-4 h-4 text-gray-900" />
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="relative">
                                                <div className="absolute -top-1.5 -right-1.5 w-full h-full bg-pink-400 rounded-lg -z-10" />
                                                <div className="bg-white rounded-lg border-4 border-black p-2 md:p-3">
                                                    <p className="text-xs text-gray-500 mb-1">Clics totaux</p>
                                                    <p className="text-base md:text-lg font-bold text-gray-900">{code.total_clicks}</p>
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

                {/* État de chargement */}
                {isLoading && (
                    <div className="flex justify-center p-8">
                        <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                )}

                {/* Modals */}
                <EditModal
                    isOpen={editModal.isOpen}
                    onClose={() => setEditModal({ isOpen: false, code: null, initialUrl: '' })}
                    code={editModal.code}
                    initialUrl={editModal.initialUrl}
                    onUpdate={handleUpdateSuccess}
                />

                <DeleteModal
                    isOpen={deleteModal.isOpen}
                    onClose={() => setDeleteModal({ isOpen: false, codeToDelete: null })}
                    code={deleteModal.codeToDelete}
                    onSuccess={handleDeleteSuccess}
                />

                <CreateModal
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    onSuccess={(newCode) => {
                        setCodes(prevCodes => [newCode, ...prevCodes]);
                    }}
                />
            </main>
        </div>
    );
};

export default TrialDashboard;