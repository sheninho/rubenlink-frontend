// app/api/auth/set-cookies/route.js
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { accessToken, refreshToken } = await request.json();

    const response = NextResponse.json(
        { success: true },
        { status: 200 }
    );

    response.cookies.set('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24, // 1 jour
        path: '/',
    });

    response.cookies.set('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 jours
        path: '/',
    });

    return response;
}