"use client";
import React, { useState } from 'react';
import { ArrowRight, Copy, Loader2, AlertCircle, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
import { usePremiumStatus } from '@/app/hooks/usePremiumStatus';

const CreatePage = () => {
    const router = useRouter();
    const [url, setUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [createdCode, setCreatedCode] = useState(null);
    const [copySuccess, setCopySuccess] = useState(false);
    const { isPremium, accountLimits } = usePremiumStatus();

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
                router.push('/dashboard');
                setUrl('');
            }
        } catch (error) {
            if (error.response?.data?.error) {
                setError(error.response.data.error);
            } else {
                setError("Une erreur s'est produite lors de la création du Rubenlink");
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
            setError("Impossible de copier le Rubenlink");
        }
    };

    const generatePNG = async () => {
        if (!createdCode) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Dimensions plus compactes
        canvas.width = 400;
        canvas.height = 200;
        
        // Fond blanc
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Dessiner un cercle décoratif
        ctx.fillStyle = '#8B5CF6'; // Violet
        ctx.beginPath();
        ctx.arc(60, 100, 40, 0, Math.PI * 2);
        ctx.fill();

        // Ajouter une icône de lien stylisée
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(45, 100);
        ctx.lineTo(75, 100);
        ctx.moveTo(50, 90);
        ctx.lineTo(70, 110);
        ctx.stroke();

        // Dessiner le code
        ctx.textAlign = 'center';
        ctx.font = 'bold 48px Arial';
        ctx.fillStyle = '#1F2937';
        ctx.fillText(createdCode.code, 250, 110);
        
        // Télécharger l'image
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `code-${createdCode.code}.png`;
        link.href = dataUrl;
        link.click();
    };

    return (
        <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="w-full max-w-xl mx-auto">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <div className="mb-8">
                            <h1 className="text-2xl font-bold text-gray-900">Créer un nouveau Rubenlink</h1>
                            <p className="text-sm text-gray-600 mt-2">
                                {isPremium ? 
                                    "✨ Mode Premium - Vos Rubenlink n'expirent jamais !" :
                                    `Vos Rubenlink expirent après ${accountLimits.codeDurationDays} jours`
                                }
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-lg font-bold mb-2 text-gray-900">Votre lien</label>
                                <div className="relative">
                                    <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                    <input
                                        type="url"
                                        className="w-full p-4 bg-white border-4 border-black rounded-xl 
                                            focus:outline-none disabled:bg-gray-50 text-gray-900 
                                            placeholder:text-gray-400"
                                        placeholder="https://votre-lien-a-partager.com"
                                        value={url}
                                        onChange={(e) => {
                                            setUrl(e.target.value);
                                            setError('');
                                        }}
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="flex items-start gap-2 bg-red-50 border-2 border-red-400 rounded-xl p-4">
                                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-red-600 flex-1">{error}</span>
                                </div>
                            )}

                            {createdCode && (
                                <div className="pt-6 border-t-4 border-dashed border-black">
                                    <div className="relative">
                                        <div className="absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10"></div>
                                        <div className="bg-white p-4 rounded-xl border-4 border-black">
                                            <div className="flex flex-col gap-4">
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <p className="text-sm text-gray-600">Votre Rubenlink</p>
                                                        <p className="text-2xl md:text-3xl font-bold tracking-wider text-gray-900">
                                                            {createdCode.code}
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => copyToClipboard(createdCode.code)}
                                                            className="p-2 hover:bg-gray-100 active:bg-gray-200 
                                                                rounded-lg transition-colors relative"
                                                            title="Copier le Rubenlink"
                                                        >
                                                            {copySuccess && (
                                                                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 
                                                                    bg-black text-white text-xs py-1 px-2 rounded">
                                                                    Copié !
                                                                </div>
                                                            )}
                                                            <Copy className="w-6 h-6 text-gray-900" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={generatePNG}
                                                            className="p-2 hover:bg-gray-100 active:bg-gray-200 
                                                                rounded-lg transition-colors"
                                                            title="Télécharger en PNG"
                                                        >
                                                            <Download className="w-6 h-6 text-gray-900" />
                                                        </button>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-600">URL de destination</p>
                                                    <p className="text-sm font-medium break-all text-gray-900">
                                                        {createdCode.destination_url}
                                                    </p>
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <p>Expire le : {new Date(createdCode.expires_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg 
                                        hover:bg-gray-800 transform transition hover:-translate-y-1 
                                        flex items-center justify-center gap-2 
                                        disabled:bg-gray-700 disabled:hover:transform-none
                                        active:transform-none active:bg-gray-900"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-6 h-6 animate-spin flex-shrink-0" />
                                            <span>Création en cours...</span>
                                        </>
                                    ) : (
                                        <>
                                            <ArrowRight className="w-6 h-6 flex-shrink-0" />
                                            <span>Générer le code</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        <button
                            onClick={() => router.push('/dashboard')}
                            className="mt-6 text-center w-full text-sm text-gray-600 
                                hover:text-gray-800 active:text-gray-900 
                                py-2 transition-colors"
                        >
                            ← Retour au tableau de bord
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CreatePage;