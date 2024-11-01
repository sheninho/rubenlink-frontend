"use client";
import React, { useState, useEffect } from 'react';
import axios from "axios";
import { API_URL } from '@/app/services/authService';
import CircularProgress from '@mui/material/CircularProgress';
import { useRouter } from "next/navigation";

export default function InscriptionForm() {
  const [email, setEmail] = useState('');
  const [first_name, setFirstName] = useState('');
  const [last_name, setLastName] = useState('');
  const [birth_date, setBirthDate] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const validateEmail = (email) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
  };

  const validateName = (name) => {
    return name.length >= 2 && name.length <= 50 && /^[a-zA-ZÀ-ÿ\s'-]+$/.test(name);
  };

  const validateBirthDate = (date) => {
    const birthDate = new Date(date);
    const today = new Date();
    const minAge = 13;
    const maxAge = 120;

    const minDate = new Date(today.getFullYear() - maxAge, today.getMonth(), today.getDate());
    const maxDate = new Date(today.getFullYear() - minAge, today.getMonth(), today.getDate());

    return birthDate >= minDate && birthDate <= maxDate;
  };

  const validateForm = () => {
    if (!validateEmail(email)) {
      setErrorMessage("L'adresse email n'est pas valide.");
      setStatus('error');
      return false;
    }
    if (!validateName(first_name)) {
      setErrorMessage("Le prénom n'est pas valide. Il doit contenir entre 2 et 50 caractères et ne peut contenir que des lettres, des espaces, des tirets et des apostrophes.");
      setStatus('error');
      return false;
    }
    if (!validateName(last_name)) {
      setErrorMessage("Le nom n'est pas valide. Il doit contenir entre 2 et 50 caractères et ne peut contenir que des lettres, des espaces, des tirets et des apostrophes.");
      setStatus('error');
      return false;
    }
    if (!validateBirthDate(birth_date)) {
      setErrorMessage("La date de naissance n'est pas valide. Vous devez avoir entre 13 et 120 ans.");
      setStatus('error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setErrorMessage('');
    setStatus('idle');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${API_URL}register/`, {
        email,
        first_name,
        last_name,
        birth_date,
      });

      if (response.data.success) {
        setStatus('success');
      } else if (response.data.next_available_email_time) {
        setCountdown(Math.round((new Date(response.data.next_available_email_time) - new Date()) / 1000));
        setErrorMessage(response.data.message || 'Veuillez attendre avant de demander un nouvel email.');
        setStatus('error');
      } else {
        setErrorMessage(response.data.message || 'Une erreur inattendue s\'est produite.');
        setStatus('error');
      }
    } catch (e) {
      setStatus('error');
      if (e.response) {
        if (e.response.status === 429 && e.response.data.next_available_email_time) {
          const waitTimeInSeconds = Math.max(0, (new Date(e.response.data.next_available_email_time) - new Date()) / 1000);
          setCountdown(Math.round(waitTimeInSeconds));
          setErrorMessage(e.response.data.message || 'Veuillez attendre avant de demander un nouvel email.');
        } else {
          setErrorMessage(e.response.data.error || 'Une erreur s\'est produite lors de l\'inscription.');
        }
      } else if (e.request) {
        setErrorMessage('Aucune réponse reçue du serveur. Veuillez vérifier votre connexion.');
      } else {
        setErrorMessage('Une erreur s\'est produite lors de l\'envoi de la requête.');
      }
    }
    setIsLoading(false);
  };

  const handleInputChange = (setter) => (ev) => {
    setter(ev.target.value);
    setErrorMessage('');
    setStatus('idle');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <h1 className="text-4xl font-bold text-center text-gray-900 py-8">Inscription</h1>
      </div>
      
      <form className="w-96" onSubmit={handleSubmit}>
        <input
          disabled={isLoading || countdown > 0}
          type="email"
          placeholder="Email"
          value={email}
          onChange={handleInputChange(setEmail)}
          required
          className="w-full px-3 py-2 placeholder-gray-300 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-indigo-100 focus:border-indigo-300"
        />
        <input
          disabled={isLoading || countdown > 0}
          type="text"
          placeholder="Prénom"
          value={first_name}
          onChange={handleInputChange(setFirstName)}
          required
          className="mt-4 w-full px-3 py-2 placeholder-gray-300 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-indigo-100 focus:border-indigo-300"
        />
        <input
          disabled={isLoading || countdown > 0}
          type="text"
          placeholder="Nom"
          value={last_name}
          onChange={handleInputChange(setLastName)}
          required
          className="mt-4 w-full px-3 py-2 placeholder-gray-300 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-indigo-100 focus:border-indigo-300"
        />
        <div className="mt-4">
          <label htmlFor="birth_date" className="block text-sm font-medium text-gray-700">
            Date de naissance
          </label>
          <input
            id="birth_date"
            disabled={isLoading || countdown > 0}
            type="date"
            value={birth_date}
            onChange={handleInputChange(setBirthDate)}
            required
            className="mt-1 w-full px-3 py-2 placeholder-gray-300 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-indigo-100 focus:border-indigo-300"
          />
        </div>

        {countdown > 0 && (
          <div className="mt-4 text-center text-sm text-gray-600">
            Prochain email disponible dans : <span className="font-bold">{formatTime(countdown)}</span>
          </div>
        )}

        {status === 'success' && (
          <div className="mt-4 bg-green-100 border-l-4 border-green-500 p-4">
            <div className="flex">
              <svg className="h-6 w-6 text-green-500 mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                <path d="M5 13l4 4L19 7"></path>
              </svg>
              <div>
                <p className="text-green-700">Inscription réussie !</p>
                <p className="text-sm text-green-600">Un email d'activation a été envoyé à votre adresse</p>
              </div>
            </div>
          </div>
        )}

        {status === 'error' && errorMessage && (
          <div className="mt-4 bg-red-100 border-l-4 border-red-500 p-4">
            <div className="flex">
              <svg className="h-6 w-6 text-red-500 mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <p className="text-red-700">{errorMessage}</p>
            </div>
          </div>
        )}

        <button
          disabled={isLoading || countdown > 0}
          className={`mt-6 w-full px-4 py-2 text-white rounded-md focus:outline-none ${
            isLoading || countdown > 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700'
          }`}
        >
          {isLoading ? <CircularProgress size={24} color="inherit" /> : "S'inscrire"}
        </button>

        <div className="mt-4 text-center text-sm text-gray-600">
          J'ai déja un compte. <button type='button' disabled={isLoading} onClick={() => router.push("/auth/connexion")} className="font-medium text-indigo-600 hover:text-indigo-500">Se connecter</button>
        </div>
        <div className="mt-2 text-center text-sm text-gray-600">
          <button type='button' disabled={isLoading} onClick={() => router.push("/")} className="font-medium text-indigo-600 hover:text-indigo-500">Retour à la page d'accueil</button>
        </div>
      </form>
    </div>
  );
}