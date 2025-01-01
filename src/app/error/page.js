import React from 'react';
import { Home, RefreshCcw } from 'lucide-react';

const ErrorPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="max-w-xl mx-auto mt-8">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-pink-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8 text-center">
                        <h1 className="text-6xl font-bold mb-4">Oops!</h1>
                        <p className="text-xl mb-8">Ce code n&apos;existe pas ou a expiré</p>

                        <div className="space-y-4">
                            <button className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transform transition hover:-translate-y-1 flex items-center justify-center gap-2">
                                <RefreshCcw className="w-5 h-5" />
                                Réessayer
                            </button>

                            <button className="w-full bg-white border-4 border-black py-4 rounded-xl font-bold hover:bg-gray-50 transform transition hover:-translate-y-1 flex items-center justify-center gap-2">
                                <Home className="w-5 h-5" />
                                Retour à l&apos;accueil
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ErrorPage;