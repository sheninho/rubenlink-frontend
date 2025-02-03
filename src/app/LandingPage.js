import React, { useState, useEffect } from 'react';
import {
    ArrowRight,
    Loader2,
    AlertTriangle,
    CheckCircle2,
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

    const progress = (code.length / 5) * 100;

    useEffect(() => {
        if (code.length === 5 && 'vibrate' in navigator) {
            navigator.vibrate(50);
        }
    }, [code]);

    const getProgressMessage = () => {
        switch (code.length) {
            case 0:
                return t('enterCode');
            case 1:
                return t('progress.start');
            case 2:
                return t('progress.almostThere');
            case 3:
                return t('progress.twoMore');
            case 4:
                return t('progress.lastOne');
            case 5:
                return t('progress.perfect');
            default:
                return '';
        }
    };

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
                className={`h-3 w-full first:rounded-l-full last:rounded-r-full transition-all duration-300 ${
                    index < code.length ? color : 'bg-gray-200'
                }`}
            />
        ));
    };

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
                window.open(response.data.destination_url, '_blank', 'noopener,noreferrer');
            }
        } catch (err) {
            if (!err.response) {
                setError(t('errors.serverError'));
            } else {
                setError(err.response.data?.error || t('errors.invalidCode'));
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 to-violet-500 p-4 md:p-8">
            <main className="max-w-xl mx-auto mt-8">
                <div className="relative">
                    <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                    <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                        <h1 className="relative">
                            <span className="block text-4xl font-bold mb-8 bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                                {t('title')}
                            </span>
                            <span className="sr-only">{t('title')}</span>
                        </h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                <div className="flex gap-1">{getProgressColors()}</div>

                                <div className="text-center font-medium text-gray-600 h-6 transition-opacity duration-300">
                                    {getProgressMessage()}
                                </div>

                                <div className="relative">
                                    <div className={`absolute -top-2 -right-2 w-full h-full bg-cyan-400 rounded-xl -z-10 
                                        transform transition-all duration-300 ${code.length === 5 ? 'scale-105' : ''}`}
                                    ></div>

                                    <label htmlFor="rubenlink-code" className="sr-only">
                                        {t('input.label')}
                                    </label>
                                    <input
                                        id="rubenlink-code"
                                        type="text"
                                        placeholder={t('input.placeholder')}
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

                                    {code.length === 5 && !error && !isLoading && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <CheckCircle2 className="w-6 h-6 text-green-500" />
                                        </div>
                                    )}
                                </div>

                                {error && (
                                    <div className="flex items-center gap-2 text-red-600 text-sm justify-center animate-shake">
                                        <AlertTriangle className="w-4 h-4" />
                                        <span>{error}</span>
                                    </div>
                                )}
                            </div>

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
                                        {t('buttons.submit.loading')}
                                    </>
                                ) : (
                                    <>
                                        <ArrowRight className={`w-6 h-6 transition-transform duration-300 
                                            ${code.length === 5 ? 'group-hover:translate-x-1' : ''}`}
                                        />
                                        {code.length === 5
                                            ? t('buttons.submit.ready')
                                            : t('buttons.submit.incomplete')}
                                    </>
                                )}
                            </button>

                            <div className="relative text-center">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t-4 border-black border-dashed"></div>
                                </div>
                                <span className="relative bg-white px-4 text-lg font-bold text-gray-900">
                                    {t('buttons.or')}
                                </span>
                            </div>

                            <div className="relative">
                                <div className="absolute -top-2 -right-2 w-full h-full bg-pink-400 rounded-xl -z-10"></div>
                                <button
                                    type="button"
                                    onClick={() => router.push('/dashboard')}
                                    className="w-full bg-white border-4 border-black py-4 rounded-xl font-bold text-lg 
                                        hover:bg-gray-50 transform transition hover:-translate-y-1 text-gray-900"
                                >
                                    {t('buttons.create')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="mt-12 space-y-6">
                    <div className="text-center text-white mb-8">
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">
                            {t('hero.title')}
                        </h2>
                        <p className="text-lg">
                            {t('hero.subtitle')}
                        </p>
                    </div>

                    <div className="relative">
                        <div className="absolute -top-4 -right-4 w-full h-full bg-yellow-400 rounded-3xl -z-10"></div>

                        <div className="relative bg-white rounded-3xl border-4 border-black p-6 md:p-8">
                            <h3 className="text-2xl font-bold mb-6 text-center text-gray-900">
                                {t('features.shortCode.title')}
                            </h3>

                            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center justify-center gap-3 text-sm">
                                    <span className="font-mono text-gray-500 truncate">
                                        {t('features.shortCode.example.before')}
                                    </span>
                                    <span className="font-mono text-gray-900 flex-shrink-0">
                                        {t('features.shortCode.example.becomes')}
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
                                <span>{t('features.usage.title')}</span>
                            </h3>

                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="flex-shrink-0 h-12 w-12 bg-black rounded-full flex items-center justify-center text-white font-bold">
                                        1
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1 text-gray-900">
                                            {t('features.usage.display.title')}
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            {t('features.usage.display.description')}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="flex-shrink-0 h-12 w-12 bg-black rounded-full flex items-center justify-center text-white font-bold">
                                        2
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1 text-gray-900">
                                            {t('features.usage.share.title')}
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            {t('features.usage.share.description')}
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
                                {t('cta.title')}
                            </h3>
                            <div className="space-y-3 mb-6">
                                <p className="text-lg">
                                    {t('cta.subtitle')}
                                </p>
                                <ul className="text-sm space-y-2">
                                    <li>• {t('cta.features.links')}</li>
                                    <li>• {t('cta.features.stats')}</li>
                                    <li>• {t('cta.features.management')}</li>
                                    <li>• {t('cta.features.support')}</li>
                                </ul>
                            </div>
                            <button
                                onClick={() => router.push('/login')}
                                className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-100 
                                    transform transition hover:-translate-y-1"
                            >
                                {t('cta.button')}
                            </button>
                            <p className="text-sm mt-3 text-gray-400">
                                {t('cta.trial')}
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LandingPage;