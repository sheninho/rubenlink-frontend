import React, { useState } from 'react';
import { X, Loader2, AlertTriangle } from 'lucide-react';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';

const CreateModal = ({ isOpen, onClose, onSuccess }) => {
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
                // Appeler le callback onSuccess avec les données du nouveau code
                if (onSuccess) {
                    onSuccess(response.data.data);
                }
                onClose();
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

export default CreateModal;