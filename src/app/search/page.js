"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { API_URL } from '@/app/services/authService';
import FooterMenu from '../components/FooterMenu';
import { CircularProgress } from '@mui/material';
import axios from 'axios';

const SearchPage = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (searchTerm) {
      const delayDebounceFn = setTimeout(() => {
        performSearch();
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    } else {
      // Si le champ de recherche est vide, réinitialisez les résultats
      setResults([]);
    }
  }, [searchTerm]);

  const performSearch = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_URL}pages-search/`, {
        params: { q: searchTerm },
      });
      setResults(response.data);
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl p-4">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Recherche</h1>

      <div className="relative mb-8">
        <div className="flex items-center bg-white border border-gray-300 rounded-lg shadow-sm focus-within:ring-2 focus-within:ring-blue-500 transition-all duration-300 ease-in-out">
          <Search className="ml-4 text-gray-500" size={24} />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-4 border-none focus:outline-none focus:ring-0"
            style={{ boxSizing: 'border-box' }}
          />
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <span className="text-sm text-gray-500">{results.length} résultats trouvés</span>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <CircularProgress size={50} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {results.map((result) => (
            <div
              key={result.code}
              className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
              <img
                src={result.banner}
                alt={result.title}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{result.title}</h2>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  {new Date(result.created_at).toLocaleDateString()}
                </span>
                <button
                  onClick={() => router.push(`/page/${result.code}`)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
                >
                  Voir Détails
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && results.length === 0 && searchTerm && (
        <div className="text-center py-12">
          <p className="text-2xl text-gray-600 mb-6">Aucun résultat trouvé pour "{searchTerm}"</p>
          <button
            onClick={() => setSearchTerm('')}
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-all"
          >
            Effacer la recherche
          </button>
        </div>
      )}
      <FooterMenu />
    </div>
  );
};

export default SearchPage;
