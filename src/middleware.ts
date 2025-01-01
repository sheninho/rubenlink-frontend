// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    // Récupérer les tokens des cookies
    const accessToken = request.cookies.get('accessToken')?.value
    const refreshToken = request.cookies.get('refreshToken')?.value

    // Récupérer l'URL actuelle
    const { pathname } = request.nextUrl

    // Liste des routes protégées qui nécessitent une authentification
    const protectedRoutes = [
        '/dashboard',
        '/premium',
    ]

    // Liste des routes publiques
    const publicRoutes = [
        '/',
        '/login',
        '/signup',
        '/faq',
        '/conditions',
        '/contact',
        '/api/auth/clear-cookies',
        '/error'
    ]

    // Vérifier si c'est une route protégée
    const isProtectedRoute = protectedRoutes.some(route => 
        pathname.startsWith(route)
    )

    // Vérifier si c'est une route publique
    const isPublicRoute = publicRoutes.some(route => 
        pathname === route || pathname.startsWith('/page/')
    )

    // Si c'est une route protégée et qu'il n'y a pas de token d'accès
    if (isProtectedRoute && !accessToken) {
        // Stocker l'URL de redirection
        const searchParams = new URLSearchParams({
            callbackUrl: pathname
        })
        
        // Rediriger vers login
        return NextResponse.redirect(
            new URL(`/login?${searchParams}`, request.url)
        )
    }

    // Routes accessibles uniquement aux non-connectés
    const authOnlyRoutes = ['/login', '/signup']
    if (accessToken && authOnlyRoutes.some(route => pathname.startsWith(route))) {
        // Rediriger vers le dashboard si déjà connecté
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // Créer la réponse
    const response = NextResponse.next()

    // Ajouter des en-têtes pour le débogage et la sécurité
    response.headers.set('x-middleware-cache', 'no-cache')
    response.headers.set('x-content-type-options', 'nosniff')
    response.headers.set('x-frame-options', 'DENY')
    response.headers.set('x-xss-protection', '1; mode=block')

    return response
}

// Configuration des routes à surveiller
export const config = {
    matcher: [
        // Routes protégées
        '/dashboard/:path*',  // Inclut /dashboard et tous ses sous-chemins
        '/premium/:path*',
        // Routes d'authentification
        '/login/:path*',     // Inclut verification
        '/signup/:path*',    // Inclut activation
        // Routes publiques (pour la redirection si déjà connecté)
        '/',
    ]
}