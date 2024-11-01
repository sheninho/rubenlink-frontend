"use client";
import React, { useState, useEffect } from 'react';
import axios from "axios";
import { API_URL } from '@/app/services/authService';
import CircularProgress from '@mui/material/CircularProgress';
import { useRouter, useSearchParams } from "next/navigation";

export function VerificationPage() {
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      verifyToken(token);
    } else {
      setErrorMessage('Aucun token trouvé dans l\'URL.');
    }
  }, [searchParams]);

  async function verifyToken(tokenToVerify) {
    if (!tokenToVerify) {
      setErrorMessage('Token invalide.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await axios.post(`${API_URL}verify-token/`, { token: tokenToVerify }, {
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.data.success) {
        setSuccessMessage('Vérification réussie. Vous allez être redirigé...');
        
        localStorage.setItem('accessToken', response.data.access_token);
        localStorage.setItem('refreshToken', response.data.refresh_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;

        setTimeout(() => {
          router.push('/');
        }, 2000);
      } else {
        setErrorMessage(response.data.message || 'Échec de la vérification. Veuillez réessayer.');
      }
    } catch (e) {
      console.error(e);
      if (e.response) {
        setErrorMessage(e.response.data.error || 'Une erreur s\'est produite lors de la vérification.');
      } else if (e.request) {
        setErrorMessage('Aucune réponse reçue du serveur. Veuillez vérifier votre connexion.');
      } else {
        setErrorMessage('Une erreur s\'est produite lors de l\'envoi de la requête.');
      }
    }

    setIsLoading(false);
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <h1 className="text-4xl font-bold text-center text-gray-900">Vérification</h1>
        {isLoading ? (
          <div className="flex justify-center">
            <CircularProgress />
          </div>
        ) : errorMessage ? (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
            <p>{errorMessage}</p>
          </div>
        ) : successMessage ? (
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4" role="alert">
            <p>{successMessage}</p>
          </div>
        ) : (
          <p className="mt-2 text-center text-sm text-gray-600">
            Vérification de votre token...
          </p>
        )}
        {!isLoading && !successMessage && (
          <div className="mt-4 text-center text-sm text-gray-600">
            <button onClick={() => router.push("/")} className="font-medium text-indigo-600 hover:text-indigo-500">
              Retour à la page d'accueil
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default VerificationPage;