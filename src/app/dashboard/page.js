"use client";
import React, { useEffect, useState } from 'react';
import { Plus, BarChart3, Trash2, Edit, Copy, ExternalLink, AlertTriangle, Sparkles, Loader2, Download, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePremiumStatus } from '../hooks/usePremiumStatus';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';

// Composant Dialog personnalisé
const CustomDialog = ({ isOpen, onClose, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Overlay avec animation */}
            <div
                className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Contenu du modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-md transform transition-all">
                    {/* Effet de superposition */}
                    <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl" />

                    {/* Contenu principal */}
                    <div className="relative bg-white rounded-xl border-4 border-black">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DeleteModal = ({ isOpen, onClose, onConfirm, code }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Overlay avec animation */}
            <div
                className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Contenu du modal */}
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <div className="relative w-full max-w-md transform transition-all">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-red-400 rounded-2xl" />
                    <div className="relative bg-white rounded-2xl border-4 border-black p-6">
                        {/* Bouton de fermeture */}
                        <button
                            onClick={onClose}
                            className="absolute top-3 right-3 p-1 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="space-y-4">
                            {/* En-tête */}
                            <div>
                                <h3 className="text-lg font-bold">
                                    Supprimer le code
                                </h3>
                                <p className="text-gray-600 mt-1">
                                    Êtes-vous sûr de vouloir supprimer ce code ? Cette action est irréversible.
                                </p>
                            </div>

                            {/* Code à supprimer */}
                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10"></div>
                                <div className="bg-white rounded-xl border-4 border-black p-3 flex justify-center">
                                    <span className="font-mono text-xl font-bold">{code}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={onClose}
                                    className="flex-1 px-4 py-3 border-4 border-black rounded-xl bg-white hover:bg-gray-50 font-bold transition transform hover:-translate-y-0.5"
                                >
                                    Annuler
                                </button>
                                <div className="relative flex-1">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-red-400 rounded-xl -z-10"></div>
                                    <button
                                        onClick={onConfirm}
                                        className="w-full px-4 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition transform hover:-translate-y-0.5 border-4 border-black"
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

const DashboardPage = () => {
    const router = useRouter();
    const {
        isPremium,
        accountLimits,
        remainingDays,
        isPremiumLoading
    } = usePremiumStatus();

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

    useEffect(() => {
        fetchCodes();
    }, [currentPage]);

    const fetchCodes = async () => {
        try {
            setIsLoading(true);
            const response = await axiosService.get(`${API_URL}codes/?page=${currentPage}&per_page=10`);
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
                const updatedCodes = codes.map(c =>
                    c.code === selectedCode.code
                        ? { ...c, destination_url: updatedUrl }
                        : c
                );
                setCodes(updatedCodes);
                handleCloseDialog();
            }
        } catch (error) {
            setUpdateError(error.response?.data?.error || "Erreur lors de la mise à jour du code");
        } finally {
            setIsUpdating(false);
        }
    };

    const openDeleteModal = (code) => {
        setDeleteModal({
            isOpen: true,
            codeToDelete: code
        });
    };

    const closeDeleteModal = () => {
        setDeleteModal({
            isOpen: false,
            codeToDelete: null
        });
    };

    const handleDelete = async () => {
        if (!deleteModal.codeToDelete) return;

        try {
            const response = await axiosService.delete(
                `${API_URL}codes/${deleteModal.codeToDelete}/delete/`
            );

            if (response.data.success) {
                setCodes(codes.filter(c => c.code !== deleteModal.codeToDelete));
                closeDeleteModal();
            }
        } catch (error) {
            setError("Erreur lors de la suppression du code");
        }
    };

    const copyToClipboard = async (code) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopySuccess(code);
            setTimeout(() => setCopySuccess(null), 2000);
        } catch (err) {
            setError("Impossible de copier le code");
        }
    };

    const generatePNG = async (code) => {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            // Configuration du canvas
            canvas.width = 600;
            canvas.height = 160;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Ajouter un cercle violet décoratif
            ctx.fillStyle = '#8B5CF6';
            ctx.beginPath();
            ctx.arc(80, 80, 40, 0, Math.PI * 2);
            ctx.fill();

            // Ajouter l'icône de lien en blanc
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(65, 80);
            ctx.lineTo(95, 80);
            ctx.moveTo(70, 70);
            ctx.lineTo(90, 90);
            ctx.stroke();

            // Dessiner le code
            ctx.font = 'bold 48px Arial';
            ctx.fillStyle = '#1F2937';
            ctx.textAlign = 'center';
            ctx.fillText(code.code, 320, 75);

            // Information complémentaire
            ctx.font = '16px Arial';
            ctx.fillStyle = '#6B7280';
            ctx.fillText(`${window.location.host}/${code.code}`, 320, 105);

            // Ajouter une bordure
            ctx.strokeStyle = '#E5E7EB';
            ctx.lineWidth = 2;
            ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

            // Télécharger le PNG
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `code-${code.code}.png`;
            link.href = dataUrl;
            link.click();
        } catch (err) {
            setError("Erreur lors de la génération du PNG");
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
        return 'À l\'instant';
    };

    const canCreateNewCode = codes.length < accountLimits.codesLimit;

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500">
            {/* Header fixe */}
            <header className="sticky top-0 bg-violet-600 bg-opacity-95 backdrop-blur-sm border-b-4 border-black p-4 z-20">
                <div className="max-w-6xl mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white">
                            {isPremium ? "✨ Codes magiques Premium" : "✨ Codes magiques"}
                        </h1>
                        <p className="text-white text-sm opacity-90">
                            {codes.length} / {accountLimits.codesLimit} codes créés
                        </p>
                    </div>
                    <div className="relative">
                        <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10"></div>
                        <button
                            onClick={() => router.push("/dashboard/create")}
                            disabled={!canCreateNewCode}
                            className="w-full sm:w-auto bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transform transition hover:-translate-y-1 flex items-center justify-center gap-2 border-4 border-black disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none"
                        >
                            <Plus className="w-5 h-5" />
                            <span className="sm:hidden">Créer un code</span>
                            <span className="hidden sm:inline">Nouveau code</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="p-4 max-w-6xl mx-auto space-y-4">
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-lg">
                        <p className="text-red-700">{error}</p>
                    </div>
                )}

                {!isPremium && isPremiumLoading && (
                    <div className="relative">
                        <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                        <div className="bg-black text-white rounded-xl p-4 text-center border-4 border-black">
                            <div className="flex items-center justify-center gap-2 mb-3">
                                <Sparkles className="w-4 h-4" />
                                <p className="text-sm">Passez en Premium pour obtenir plus de codes et une durée illimitée !</p>
                            </div>
                            <button
                                onClick={() => router.push("/premium")}
                                className="bg-white text-black px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transform transition hover:-translate-y-1 text-sm"
                            >
                                Découvrir le Premium</button>
                        </div>
                    </div>
                )}

                {/* État vide */}
                {!isLoading && codes.length === 0 ? (
                    <div className="relative mt-8">
                        <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
                        <div className="bg-white rounded-2xl border-4 border-black p-8 text-center">
                            <div className="max-w-md mx-auto">
                                <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Sparkles className="w-8 h-8 text-violet-600" />
                                </div>

                                <h2 className="text-2xl font-bold mb-4">
                                    Créez votre premier code magique !
                                </h2>

                                <p className="text-gray-600 mb-8">
                                    Transformez vos liens en codes courts et élégants.
                                    Suivez leurs statistiques et gérez-les facilement.
                                </p>

                                <div className="relative inline-block">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                    <button
                                        onClick={() => router.push("/dashboard/create")}
                                        className="bg-black text-white px-8 py-4 rounded-xl font-bold hover:bg-gray-800 transform transition hover:-translate-y-1 flex items-center justify-center gap-2 border-4 border-black"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Créer mon premier code
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {!canCreateNewCode && (
                            <div className="bg-orange-100 border-l-4 border-orange-500 p-4 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                                    <p className="text-orange-700">
                                        {isPremium
                                            ? "Vous avez atteint votre limite de codes premium."
                                            : "Vous avez atteint votre limite de codes gratuits. Passez en premium pour en créer plus !"}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Liste des codes */}
                        {codes.map((code) => (
                            <div key={code.code} className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-2xl -z-10"></div>
                                <div className="bg-white rounded-2xl border-4 border-black p-4">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-mono text-xl font-bold">{code.code}</span>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => copyToClipboard(code.code)}
                                                        className="p-1.5 hover:bg-gray-100 rounded-lg transition relative"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                        {copySuccess === code.code && (
                                                            <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs py-1 px-2 rounded">
                                                                Copié !
                                                            </span>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => generatePNG(code)}
                                                        className="p-1.5 hover:bg-gray-100 rounded-lg transition"
                                                        title="Télécharger en PNG"
                                                    >
                                                        <Download className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-500">Créé le {formatDate(code.created_at)}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openDeleteModal(code.code)}
                                                className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="relative mb-4">
                                        <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-lg -z-10"></div>
                                        <div className="bg-white rounded-lg border-4 border-black p-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="truncate text-sm flex-1">{code.destination_url}</p>
                                                <div className="flex gap-1 flex-shrink-0">
                                                    <button
                                                        onClick={() => handleEdit(code)}
                                                        className="p-1.5 hover:bg-gray-100 rounded-lg"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <a
                                                        href={code.destination_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-1.5 hover:bg-gray-100 rounded-lg"
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mb-4">
                                        <div className="relative">
                                            <div className="absolute -top-1.5 -right-1.5 w-full h-full bg-pink-400 rounded-lg -z-10"></div>
                                            <div className="bg-white rounded-lg border-4 border-black p-3">
                                                <p className="text-xs text-gray-500 mb-1">Clics totaux</p>
                                                <p className="text-lg font-bold">{code.total_clicks}</p>
                                            </div>
                                        </div>
                                        <div className="relative">
                                            <div className="absolute -top-1.5 -right-1.5 w-full h-full bg-yellow-400 rounded-lg -z-10"></div>
                                            <div className="bg-white rounded-lg border-4 border-black p-3">
                                                <p className="text-xs text-gray-500 mb-1">Dernier clic</p>
                                                <p className="text-sm font-bold">{getTimeAgo(code.last_click_at)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2 text-sm">
                                        {!isPremium && code.expires_at && (
                                            <div className="flex items-center gap-2 text-orange-600">
                                                <AlertTriangle className="w-4 h-4" />
                                                <span>Expire le {formatDate(code.expires_at)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center gap-2 mt-4">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`px-4 py-2 rounded-lg border-2 border-black ${currentPage === i + 1
                                                ? 'bg-black text-white'
                                                : 'bg-white hover:bg-gray-100'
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

                {/* Modal de mise à jour */}
                <CustomDialog
                    isOpen={isDialogOpen}
                    onClose={handleCloseDialog}
                >
                    <div className="p-6 space-y-6">
                        {/* En-tête du modal */}
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-xl font-bold">
                                    Modifier le code {selectedCode?.code}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Modifiez l'URL de destination de votre code
                                </p>
                            </div>
                            <button
                                onClick={handleCloseDialog}
                                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Formulaire */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium">
                                    Nouvelle URL de destination
                                </label>
                                <div className="relative">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                    <input
                                        type="url"
                                        value={updatedUrl}
                                        onChange={(e) => {
                                            setUpdatedUrl(e.target.value);
                                            setUpdateError('');
                                        }}
                                        className="w-full p-4 bg-white border-4 border-black rounded-xl focus:outline-none disabled:bg-gray-50"
                                        placeholder="https://votre-nouvelle-url.com"
                                        disabled={isUpdating}
                                    />
                                </div>
                            </div>

                            {/* Message d'erreur */}
                            {updateError && (
                                <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                    <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                                    <span className="text-red-600">{updateError}</span>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleCloseDialog}
                                    className="flex-1 px-4 py-3 border-4 border-black rounded-xl bg-white hover:bg-gray-50 font-bold"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleUpdate}
                                    disabled={isUpdating || !validateUrl(updatedUrl)}
                                    className="flex-1 px-4 py-3 border-4 border-black rounded-xl bg-black text-white hover:bg-gray-800 font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isUpdating ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Mise à jour...
                                        </>
                                    ) : (
                                        'Mettre à jour'
                                    )}
                                </button>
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
            </main>
        </div>
    );
};

export default DashboardPage;