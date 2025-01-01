'use client'

import { useUniqueCode } from '../hooks/usePremiumStatus'

export default function ClientWrapper({ children }) {
    const { uniqueCode, isLoading } = useUniqueCode()

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-900"></div>
            </div>
        )
    }

    if (!uniqueCode) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
                <h1 className="text-2xl font-bold mb-4">Oops! Something went wrong</h1>
                <p className="mb-4">We&apos;re having trouble loading the page right now.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                    Refresh Page
                </button>
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-screen mx-auto">
            {children}
        </div>
    )
}