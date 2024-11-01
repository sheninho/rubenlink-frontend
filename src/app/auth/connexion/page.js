"use client";
import React, { useState, useEffect } from 'react';
import axios from "axios";
import { API_URL } from '@/app/services/authService';
import CircularProgress from '@mui/material/CircularProgress';
import { useRouter } from "next/navigation";

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [nextEmailTime, setNextEmailTime] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [status, setStatus] = useState('idle'); // 'idle', 'success', 'error'
  const router = useRouter();

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const validateEmail = (email) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  async function loginUser(ev) {
    ev.preventDefault();
    setErrorMessage('');
    setStatus('idle');

    if (!validateEmail(email)) {
      setErrorMessage("L'adresse email n'est pas valide.");
      setStatus('error');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${API_URL}login/`, { email }, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      if (response.data.success) {
        setStatus('success');
      } else if (response.data.next_available_email_time) {
        setNextEmailTime(new Date(response.data.next_available_email_time));
        const waitTimeInSeconds = Math.max(0, (new Date(response.data.next_available_email_time) - new Date()) / 1000);
        setCountdown(Math.round(waitTimeInSeconds));
        setErrorMessage(response.data.message || 'Veuillez attendre avant de demander un nouvel email.');
        setStatus('error');
      } else {
        setErrorMessage(response.data.message || 'Une erreur inattendue s\'est produite.');
        setStatus('error');
      }
    } catch (e) {
      console.error(e);
      setStatus('error');
      if (e.response) {
        if (e.response.status === 429 && e.response.data.next_available_email_time) {
          setNextEmailTime(new Date(e.response.data.next_available_email_time));
          const waitTimeInSeconds = Math.max(0, (new Date(e.response.data.next_available_email_time) - new Date()) / 1000);
          setCountdown(Math.round(waitTimeInSeconds));
          setErrorMessage(e.response.data.message || 'Veuillez attendre avant de demander un nouvel email.');
        } else {
          setErrorMessage(e.response.data.error || 'Une erreur s\'est produite lors de la connexion.');
        }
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
        <h1 className="py-8 text-4xl font-bold text-center text-gray-900">Connexion</h1>
      </div>

      <input
        disabled={isLoading || countdown > 0}
        type="email"
        placeholder="Email"
        value={email}
        onChange={(ev) => {
          setEmail(ev.target.value);
          setErrorMessage('');
          setStatus('idle');
        }}
        required
        className="w-96 px-3 py-2 placeholder-gray-300 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-indigo-100 focus:border-indigo-300"
      />

      {countdown > 0 && (
        <div className="mt-4 text-center text-sm text-gray-600">
          Prochain email disponible dans : <span className="font-bold">{formatTime(countdown)}</span>
        </div>
      )}
      
      {status === 'success' && (
        <div className="mt-4 bg-green-100 border-l-4 border-green-500 p-4 w-96">
          <div className="flex">
            <svg className="h-6 w-6 text-green-500 mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
              <path d="M5 13l4 4L19 7"></path>
            </svg>
            <div>
              <p className="text-green-700">Un email de connexion vous a été envoyé !</p>
              <p className="text-sm text-green-600">Vérifiez votre boîte de réception et vos spams</p>
            </div>
          </div>
        </div>
      )}

      {status === 'error' && errorMessage && (
        <div className="mt-4 bg-red-100 border-l-4 border-red-500 p-4 w-96">
          <div className="flex">
            <svg className="h-6 w-6 text-red-500 mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
              <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <p className="text-red-700">{errorMessage}</p>
          </div>
        </div>
      )}

      <button
        onClick={(ev) => loginUser(ev)}
        disabled={isLoading || countdown > 0}
        className={`mt-6 w-96 px-4 py-2 text-white rounded-md focus:outline-none ${
          isLoading || countdown > 0
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700'
        }`}
      >
        {isLoading ? <CircularProgress size={24} color="inherit" /> : "Recevoir un lien de connexion"}
      </button>

      <div className="mt-4 text-center text-sm text-gray-600">
        Je n'ai pas de compte. <button type='button' disabled={isLoading} onClick={() => router.push("/auth/inscription")} className="font-medium text-indigo-600 hover:text-indigo-500">S'inscrire</button>
      </div>
      
      <div className="mt-2 text-center text-sm text-gray-600">
        <button type='button' disabled={isLoading} onClick={() => router.push("/")} className="font-medium text-indigo-600 hover:text-indigo-500">Retour à la page d'accueil</button>
      </div>
    </div>
  );
}

export default LoginForm;