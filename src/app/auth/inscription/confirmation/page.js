"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";
import axios from "axios";
import { API_URL } from '@/app/services/authService';

export function EmailSentConfirmation() {
  const [email, setEmail] = useState('');
  const [nextEmailTime, setNextEmailTime] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const storedEmail = sessionStorage.getItem('emailForLogin') || sessionStorage.getItem('emailForInscription');
    if (storedEmail) {
      setEmail(storedEmail);
      checkNextEmailTime(storedEmail);
    } else {
      router.push('/auth/connexion');
    }
  }, []);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  async function checkNextEmailTime(emailToCheck) {
    try {
      const response = await axios.get(`${API_URL}get-next-email-time/?email=${emailToCheck}`);
      if (!response.data.can_send_email) {
        setNextEmailTime(new Date(response.data.next_available_email_time));
        setCountdown(response.data.wait_time_minutes * 60);
      }
    } catch (error) {
      console.error('Error checking next email time:', error);
      setErrorMessage('Erreur lors de la vérification du temps d\'attente.');
    }
  }

  const handleResendEmail = async () => {
    if (countdown > 0) return;

    try {
      const response = await axios.post(`${API_URL}login/`, { email });
      if (response.data.success) {
        setSuccessMessage('Un nouvel email de confirmation a été envoyé. Veuillez vérifier votre boîte de réception.');
        if (response.data.next_available_email_time) {
          setNextEmailTime(new Date(response.data.next_available_email_time));
          const waitTimeInSeconds = Math.max(0, (new Date(response.data.next_available_email_time) - new Date()) / 1000);
          setCountdown(Math.round(waitTimeInSeconds));
        }
      } else {
        setErrorMessage(response.data.message || 'Échec de l\'envoi du nouvel email. Veuillez réessayer.');
      }
    } catch (error) {
      console.error('Error resending email:', error);
      if (error.response && error.response.data && error.response.data.message) {
        setErrorMessage(error.response.data.message);
      } else {
        setErrorMessage('Une erreur s\'est produite lors de l\'envoi du nouvel email.');
      }
      checkNextEmailTime(email);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (!email) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <h1 className="text-4xl font-bold text-center text-gray-900">Email Envoyé</h1>
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md shadow-sm" role="alert">
          <p className="font-bold">Succès!</p>
          <p>Un email de confirmation a été envoyé à {email}.</p>
        </div>
        <p className="mt-2 text-center text-sm text-gray-600">
          Veuillez vérifier votre boîte de réception et cliquer sur le lien dans l'email pour continuer.
        </p>
        {errorMessage && (
          <div className="mt-2 text-center text-sm text-red-600 bg-red-100 p-3 rounded-md">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mt-2 text-center text-sm text-green-600 bg-green-100 p-3 rounded-md">
            {successMessage}
          </div>
        )}
        <div className="mt-6 text-center">
          <button 
            onClick={handleResendEmail} 
            disabled={countdown > 0}
            className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              countdown > 0 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
            } transition duration-150 ease-in-out`}
          >
            {countdown > 0 ? (
              <span>
                Renvoyer l'email dans <span className="font-bold">{formatTime(countdown)}</span>
              </span>
            ) : (
              "Renvoyer l'email"
            )}
          </button>
        </div>
        <div className="mt-4 text-center">
          <button 
            onClick={() => router.push("/")} 
            className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-indigo-600 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out"
          >
            Retour à la page d'accueil
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmailSentConfirmation;