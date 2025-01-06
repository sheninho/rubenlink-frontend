import React, { useState } from 'react';
import { X, Loader2, AlertTriangle } from 'lucide-react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';

const DeleteModal = ({ isOpen, onClose, code, onSuccess }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleDelete = async () => {
        if (!code) return;
        setIsLoading(true);
        setError('');

        try {
            const response = await axiosService.delete(`${API_URL}codes/${code}/delete/`);
            if (response.data.success) {
                onSuccess(code);
                onClose();
            }
        } catch (error) {
            setError("Une erreur s'est produite lors de la suppression");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
                onClick={!isLoading ? onClose : undefined} />
            <div className="flex min-h-full items-end sm:items-center justify-center p-4">
                <div className="relative w-full max-w-md transform">
                    <div className="absolute -top-3 -right-3 w-full h-full bg-red-400 rounded-2xl" />
                    <div className="relative bg-white rounded-2xl border-4 border-black p-6">
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="absolute top-3 right-3 p-2 hover:bg-gray-100 
                                active:bg-gray-200 rounded-lg transition-colors
                                disabled:opacity-50 disabled:hover:bg-white"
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

                            {error && (
                                <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                    <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-red-600 flex-1">{error}</span>
                                </div>
                            )}

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-yellow-400 rounded-xl -z-10" />
                                <div className="bg-white rounded-xl border-4 border-black p-3 flex justify-center">
                                    <span className="font-mono text-xl font-bold text-gray-900">{code}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={onClose}
                                    disabled={isLoading}
                                    className="flex-1 px-4 py-3 border-4 border-black rounded-xl 
                                        bg-white text-gray-900 font-bold
                                        hover:bg-gray-50 active:bg-gray-100 
                                        transition transform hover:-translate-y-0.5
                                        active:transform-none
                                        disabled:opacity-50 disabled:cursor-not-allowed 
                                        disabled:hover:bg-white disabled:hover:transform-none"
                                >
                                    Annuler
                                </button>
                                <div className="relative flex-1">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-red-400 rounded-xl -z-10" />
                                    <button
                                        onClick={handleDelete}
                                        disabled={isLoading}
                                        className="w-full px-4 py-3 bg-red-500 text-white rounded-xl font-bold 
                                            hover:bg-red-600 active:bg-red-700 
                                            transition transform hover:-translate-y-0.5
                                            active:transform-none border-4 border-black
                                            disabled:opacity-50 disabled:cursor-not-allowed
                                            disabled:hover:transform-none
                                            flex items-center justify-center gap-2"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                <span>Suppression...</span>
                                            </>
                                        ) : (
                                            'Supprimer'
                                        )}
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

export default DeleteModal;