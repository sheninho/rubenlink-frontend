// app/api/auth/clear-all-cookies/route.js
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
    const cookieStore = cookies();
    
    // Récupérer tous les cookies
    const allCookies = cookieStore.getAll();
    
    // Supprimer chaque cookie
    allCookies.forEach(cookie => {
        cookieStore.delete(cookie.name);
    });
    
    return NextResponse.json({ 
        success: true,
        message: 'Tous les cookies ont été supprimés'
    });
}