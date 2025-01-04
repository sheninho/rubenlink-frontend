"use client";
import React, { useEffect, useState } from 'react';
import { Plus, Home, Trash2, Edit, Copy, ExternalLink, AlertTriangle, Sparkles, Loader2, X, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axiosService from '@/app/services/axiosService';
import axios from 'axios';
import { API_URL } from '@/app/services/authService';

// Custom Dialog Component
const CustomDialog = ({ isOpen, onClose, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
                onClick={onClose} />
            <div className="flex min-h-full items-end sm:items-center justify-center p-4">
                <div className="relative w-full max-w-md transform transition-all">
                    <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl" />
                    <div className="relative bg-white rounded-xl border-4 border-black">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Delete Modal Component
const DeleteModal = ({ isOpen, onClose, onConfirm, code }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
                onClick={onClose} />
            <div className="flex min-h-full items-end sm:items-center justify-center p-4">
                <div className="relative w-full max-w-md transform">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-red-400 rounded-2xl" />
                    <div className="relative bg-white rounded-2xl border-4 border-black p-6">
                        <button
                            onClick={onClose}
                            className="absolute top-3 right-3 p-2 hover:bg-gray-100 
                                active:bg-gray-200 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-900" />
                        </button>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Supprimer le code</h3>
                                <p className="text-gray-600 mt-1">
                                    Êtes-vous sûr de vouloir supprimer ce code ? Cette action est irréversible.
                                </p>
                            </div>
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10" />
                                <div className="bg-white rounded-xl border-4 border-black p-3 flex justify-center">
                                    <span className="font-mono text-xl font-bold text-gray-900">{code}</span>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={onClose}
                                    className="flex-1 px-4 py-3 border-4 border-black rounded-xl 
                                        bg-white text-gray-900 font-bold
                                        hover:bg-gray-50 active:bg-gray-100 
                                        transition transform hover:-translate-y-0.5
                                        active:transform-none"
                                >
                                    Annuler
                                </button>
                                <div className="relative flex-1">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-red-400 rounded-xl -z-10" />
                                    <button
                                        onClick={onConfirm}
                                        className="w-full px-4 py-3 bg-red-500 text-white rounded-xl font-bold 
                                            hover:bg-red-600 active:bg-red-700 
                                            transition transform hover:-translate-y-0.5
                                            active:transform-none border-4 border-black"
                                    >
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


// CreateModal Component
const CreateModal = ({ isOpen, onClose }) => {
    const [url, setUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [createdCode, setCreatedCode] = useState(null);
    const [copySuccess, setCopySuccess] = useState(false);

    const validateUrl = (url) => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setCreatedCode(null);
        setCopySuccess(false);

        if (!url.trim()) {
            setError('Veuillez entrer une URL');
            return;
        }

        if (!validateUrl(url)) {
            setError("L'URL n'est pas valide");
            return;
        }

        setIsLoading(true);
        try {
            const response = await axiosService.post(`${API_URL}codes/create/`, {
                destination_url: url
            });

            if (response.data.success) {
                setCreatedCode(response.data.data);
                setUrl('');
                // Refresh codes list after creation
                window.location.reload();
            }
        } catch (error) {
            if (error.response?.data?.error) {
                setError(error.response.data.error);
            } else {
                setError("Une erreur s'est produite lors de la création du code");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        } catch (err) {
            setError("Impossible de copier le code");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
                onClick={onClose} />
            <div className="flex min-h-full items-end sm:items-center justify-center p-4">
                <div className="relative w-full max-w-lg transform">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-yellow-400 rounded-2xl" />
                    <div className="relative bg-white rounded-2xl border-4 border-black p-6">
                        <button
                            onClick={onClose}
                            className="absolute top-3 right-3 p-2 hover:bg-gray-100 
                                active:bg-gray-200 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-900" />
                        </button>

                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">Créer un nouveau code</h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Entrez l&apos;URL que vous souhaitez raccourcir
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-900">
                                        URL de destination
                                    </label>
                                    <div className="relative">
                                        <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10" />
                                        <input
                                            type="url"
                                            value={url}
                                            onChange={(e) => {
                                                setUrl(e.target.value);
                                                setError('');
                                            }}
                                            className="w-full p-4 bg-white border-4 border-black rounded-xl 
                                                focus:outline-none disabled:bg-gray-50 
                                                text-gray-900 placeholder:text-gray-400"
                                            placeholder="https://votre-url.com"
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                        <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                        <span className="text-red-600 flex-1">{error}</span>
                                    </div>
                                )}

                                {createdCode && (
                                    <div className="relative">
                                        <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10" />
                                        <div className="bg-white rounded-xl border-4 border-black p-4 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <p className="font-mono text-xl font-bold text-gray-900">
                                                    {createdCode.code}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => copyToClipboard(createdCode.code)}
                                                    className="p-2 hover:bg-gray-100 active:bg-gray-200 
                                                        rounded-lg transition relative"
                                                >
                                                    <Copy className="w-4 h-4 text-gray-900" />
                                                    {copySuccess && (
                                                        <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 
                                                            bg-black text-white text-xs py-1 px-2 rounded">
                                                            Copié !
                                                        </span>
                                                    )}
                                                </button>
                                            </div>
                                            <p className="text-sm text-gray-600 break-all">
                                                {createdCode.destination_url}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex-1 px-4 py-3 border-4 border-black rounded-xl 
                                            bg-white text-gray-900 font-bold
                                            hover:bg-gray-50 active:bg-gray-100 
                                            transition transform hover:-translate-y-0.5
                                            active:transform-none"
                                    >
                                        Annuler
                                    </button>
                                    <div className="relative flex-1">
                                        <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10" />
                                        <button
                                            type="submit"
                                            disabled={isLoading || !validateUrl(url)}
                                            className="w-full px-4 py-3 bg-black text-white rounded-xl font-bold
                                                hover:bg-gray-800 active:bg-gray-900 border-4 border-black
                                                transition transform hover:-translate-y-0.5 active:transform-none
                                                disabled:opacity-50 disabled:cursor-not-allowed
                                                flex items-center justify-center gap-2"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                    <span>Création...</span>
                                                </>
                                            ) : (
                                                'Créer'
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const TrialDashboard = ({ remainingDays, codesLimit }) => {
    const router = useRouter();
    const accountLimits = {
        codesLimit: 100
    };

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

    const [codes, setCodes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [copySuccess, setCopySuccess] = useState(null);
    const [selectedCode, setSelectedCode] = useState(null);
    const [updatedUrl, setUpdatedUrl] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        codeToDelete: null
    });
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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
            setError("Erreur lors du chargement des codes");
        } finally {
            setIsLoading(false);
        }
    };

    // Other functions remain the same...
    const handleEdit = (code) => {
        setSelectedCode(code);
        setUpdatedUrl(code.destination_url);
        setUpdateError('');
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setSelectedCode(null);
        setUpdatedUrl('');
        setUpdateError('');
    };

    const handleUpdate = async () => {
        if (!selectedCode) return;
        setIsUpdating(true);
        setUpdateError('');
        try {
            const response = await axiosService.put(`${API_URL}codes/${selectedCode.code}/`, {
                destination_url: updatedUrl
            });
            if (response.data.success) {
                setCodes(codes.map(c => c.code === selectedCode.code ? { ...c, destination_url: updatedUrl } : c));
                handleCloseDialog();
            }
        } catch (error) {
            setUpdateError(error.response?.data?.error || "Erreur lors de la mise à jour");
        } finally {
            setIsUpdating(false);
        }
    };

    const openDeleteModal = (code) => {
        setDeleteModal({ isOpen: true, codeToDelete: code });
    };

    const closeDeleteModal = () => {
        setDeleteModal({ isOpen: false, codeToDelete: null });
    };

    const handleDelete = async () => {
        if (!deleteModal.codeToDelete) return;
        try {
            const response = await axiosService.delete(`${API_URL}codes/${deleteModal.codeToDelete}/delete/`);
            if (response.data.success) {
                setCodes(codes.filter(c => c.code !== deleteModal.codeToDelete));
                closeDeleteModal();
            }
        } catch (error) {
            setError("Erreur lors de la suppression");
        }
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

    const validateUrl = (url) => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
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

    // Return statement with updated UI structure
    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500">
            {/* Header */}
            <header className="sticky top-0 bg-violet-600 bg-opacity-95 backdrop-blur-sm border-b-4 border-black 
                p-4 z-20">
                <div className="max-w-6xl mx-auto flex flex-col gap-4">
                    {/* Trial Banner */}
                    <div className="bg-blue-100 border-l-4 border-blue-500 p-4 rounded-lg w-full">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-blue-700 font-semibold text-sm md:text-base">
                                    Période d&apos;essai en cours
                                </p>
                                <p className="text-blue-600 text-xs md:text-sm">
                                    Il vous reste {remainingDays} jour{remainingDays > 1 ? 's' : ''} d&apos;essai
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-white">
                                ✨ Mes codes magiques
                            </h1>
                            <p className="text-white text-sm opacity-90">
                                {codes.length} / 100 codes créés
                            </p>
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
                                    Créez votre premier code magique !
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
                                        <span>Créer mon premier code</span>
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
                                        Vous avez atteint votre limite de 100 codes.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Liste des codes */}
                        {codes.map((code) => (
                            <div key={code.code} className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-2xl -z-10" />
                                <div className="bg-white rounded-2xl border-4 border-black p-4">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-mono text-xl font-bold text-gray-900">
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
                                            <p className="text-sm text-gray-500">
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
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="relative mb-4">
                                        <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-lg -z-10" />
                                        <div className="bg-white rounded-lg border-4 border-black p-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="truncate text-sm flex-1 text-gray-900">
                                                    {code.destination_url}
                                                </p>
                                                <div className="flex gap-1 flex-shrink-0">
                                                    <button
                                                        onClick={() => handleEdit(code)}
                                                        className="p-2 hover:bg-gray-100 active:bg-gray-200 
                                                            rounded-lg transition-colors"
                                                        aria-label="Modifier l'URL"
                                                    >
                                                        <Edit className="w-4 h-4 text-gray-900" />
                                                    </button>
                                                    <a
                                                        href={code.destination_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2 hover:bg-gray-100 active:bg-gray-200 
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
                                            <div className="bg-white rounded-lg border-4 border-black p-3">
                                                <p className="text-xs text-gray-500 mb-1">Clics totaux</p>
                                                <p className="text-lg font-bold text-gray-900">{code.total_clicks}</p>
                                            </div>
                                        </div>
                                        <div className="relative">
                                            <div className="absolute -top-1.5 -right-1.5 w-full h-full bg-yellow-400 rounded-lg -z-10" />
                                            <div className="bg-white rounded-lg border-4 border-black p-3">
                                                <p className="text-xs text-gray-500 mb-1">Dernier clic</p>
                                                <p className="text-sm font-bold text-gray-900">
                                                    {getTimeAgo(code.last_click_at)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Pagination optimisée pour mobile */}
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

                {/* Modal de mise à jour optimisé pour mobile */}
                <CustomDialog isOpen={isDialogOpen} onClose={handleCloseDialog}>
                    <div className="p-6 space-y-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">
                                    Modifier le code {selectedCode?.code}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Modifiez l&apos;URL de destination de votre code
                                </p>
                            </div>
                            <button
                                onClick={handleCloseDialog}
                                className="p-2 hover:bg-gray-100 active:bg-gray-200 
                                    rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-900" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-900">
                                    Nouvelle URL de destination
                                </label>
                                <div className="relative">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10" />
                                    <input
                                        type="url"
                                        value={updatedUrl}
                                        onChange={(e) => {
                                            setUpdatedUrl(e.target.value);
                                            setUpdateError('');
                                        }}
                                        className="w-full p-4 bg-white border-4 border-black rounded-xl 
                                            focus:outline-none disabled:bg-gray-50 
                                            text-gray-900 placeholder:text-gray-400"
                                        placeholder="https://votre-nouvelle-url.com"
                                        disabled={isUpdating}
                                    />
                                </div>
                            </div>

                            {updateError && (
                                <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                    <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-red-600 flex-1">{updateError}</span>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleCloseDialog}
                                    className="flex-1 px-4 py-3 border-4 border-black rounded-xl 
                                        bg-white text-gray-900 font-bold
                                        hover:bg-gray-50 active:bg-gray-100 
                                        transition transform hover:-translate-y-0.5
                                        active:transform-none"
                                >
                                    Annuler
                                </button>
                                <div className="relative flex-1">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10" />
                                    <button
                                        onClick={handleUpdate}
                                        disabled={isUpdating || !validateUrl(updatedUrl)}
                                        className="w-full px-4 py-3 bg-black text-white rounded-xl font-bold
                                            hover:bg-gray-800 active:bg-gray-900 border-4 border-black
                                            transition transform hover:-translate-y-0.5 active:transform-none
                                            disabled:opacity-50 disabled:cursor-not-allowed
                                            flex items-center justify-center gap-2"
                                    >
                                        {isUpdating ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                <span>Mise à jour...</span>
                                            </>
                                        ) : (
                                            'Mettre à jour'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </CustomDialog>

                <DeleteModal
                    isOpen={deleteModal.isOpen}
                    onClose={closeDeleteModal}
                    onConfirm={handleDelete}
                    code={deleteModal.codeToDelete}
                />

                <CreateModal
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                />
            </main>
        </div>
    );
};

export default TrialDashboard;