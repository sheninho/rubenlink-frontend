// app/api/auth/clear-cookies/route.js
import { NextResponse } from 'next/server';

export async function POST() {
    const response = NextResponse.json(
        { success: true },
        { status: 200 }
    );

    // Supprimer les cookies en définissant une date d'expiration passée
    response.cookies.set({
        name: 'accessToken',
        value: '',
        expires: new Date(0),
        path: '/'
    });

    response.cookies.set({
        name: 'refreshToken',
        value: '',
        expires: new Date(0),
        path: '/'
    });

    return response;
}