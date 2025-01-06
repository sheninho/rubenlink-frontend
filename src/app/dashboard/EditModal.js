import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertTriangle } from 'lucide-react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';

const EditModal = ({ isOpen, onClose, code, initialUrl, onUpdate }) => {
    const [updatedUrl, setUpdatedUrl] = useState(initialUrl);
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setUpdatedUrl(initialUrl);
        setError('');
    }, [initialUrl]);

    const validateUrl = (url) => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    const handleUpdate = async () => {
        setIsUpdating(true);
        setError('');
        try {
            const response = await axiosService.put(`${API_URL}codes/${code}/`, {
                destination_url: updatedUrl
            });
            if (response.data.success) {
                onUpdate(code, updatedUrl);
                onClose();
            }
        } catch (error) {
            setError(error.response?.data?.error || "Erreur lors de la mise à jour");
        } finally {
            setIsUpdating(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
                onClick={!isUpdating ? onClose : undefined} />
            <div className="flex min-h-full items-end sm:items-center justify-center p-4">
                <div className="relative w-full max-w-lg transform">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-yellow-400 rounded-2xl" />
                    <div className="relative bg-white rounded-2xl border-4 border-black p-6">
                        <button
                            onClick={onClose}
                            disabled={isUpdating}
                            className="absolute top-3 right-3 p-2 hover:bg-gray-100 
                                active:bg-gray-200 rounded-lg transition-colors
                                disabled:opacity-50 disabled:hover:bg-white"
                        >
                            <X className="w-5 h-5 text-gray-900" />
                        </button>

                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">
                                    Modifier le code {code}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Modifiez l&apos;URL de destination de votre code
                                </p>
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
                                                setError('');
                                            }}
                                            className="w-full p-4 bg-white border-4 border-black rounded-xl 
                                                focus:outline-none disabled:bg-gray-50 
                                                text-gray-900 placeholder:text-gray-400"
                                            placeholder="https://votre-nouvelle-url.com"
                                            disabled={isUpdating}
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                        <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                        <span className="text-red-600 flex-1">{error}</span>
                                    </div>
                                )}

                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={onClose}
                                        disabled={isUpdating}
                                        className="flex-1 px-4 py-3 border-4 border-black rounded-xl 
                                            bg-white text-gray-900 font-bold
                                            hover:bg-gray-50 active:bg-gray-100 
                                            transition transform hover:-translate-y-0.5
                                            active:transform-none
                                            disabled:opacity-50 disabled:cursor-not-allowed 
                                            disabled:hover:transform-none"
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
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditModal;