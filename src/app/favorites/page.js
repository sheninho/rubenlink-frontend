"use client";
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import axiosService from '../services/axiosService';
import withAuth from '../hoc/authRequired';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { Heart, ArrowLeft } from 'lucide-react';

// Composant pour une carte de favori
const PageCard = ({ code, title, created_at, visits, price, price_type, currency, banner }) => {
  const router = useRouter();

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 cursor-pointer">
      <img src={banner} alt={title} className="w-full h-48 object-cover rounded-lg mb-4" />
      <h3 className="font-semibold text-xl text-gray-800 mb-2">{title}</h3>
      <div className="flex justify-between items-center">
        {visits > 0 && <span className="text-sm text-gray-600">{visits} visites</span>}
      </div>
      {['from', 'fixed'].includes(price_type) && (
        <div className="flex justify-between items-center mb-4">
          <span className="font-bold text-indigo-600 text-lg">
            {price_type === 'from' ? `À partir de ` : ''}
            {price} {currency}
          </span>
        </div>
      )}
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">
          {new Date(created_at).toLocaleDateString()}
        </span>
        <button
          onClick={() => router.push(`/page/${code}`)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
        >
          Voir Détails
        </button>
      </div>
    </div>
  );
};

// Composant principal pour l'affichage des favoris
const FavoritesPage = () => {
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosService.get(`/user-favorites/?page=${currentPage}`);
      setFavorites(response.data.pages);
      setTotalPages(response.data.num_pages);
    } catch (err) {
      console.error('Erreur lors du chargement des favoris:', err);
      setError('Failed to fetch favorites.');
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  return (
    <div className="p-4">
      <div className="flex items-center mb-6">
        <button
          onClick={() => router.back()}
          className="bg-transparent flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="mr-2" size={20} />
          Retour
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-lg overflow-hidden">
              <Skeleton height={192} width="100%" className="mb-4" /> {/* Image placeholder */}
              <Skeleton height={20} width="80%" className="mb-2" /> {/* Title placeholder */}
              <Skeleton height={20} width="60%" className="mb-4" /> {/* Price placeholder */}
              <Skeleton height={20} width="50%" /> {/* Date placeholder */}
            </div>
          ))}
        </div>
      ) : error ? (
        <p>{error}</p>
      ) : favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-screen text-center">
          <Heart className="text-gray-400 mb-4" size={48} />
          <h2 className="text-2xl font-bold mb-2">Aucun favori trouvé</h2>
          <p className="text-gray-600 mb-4">
            Vous n'avez pas encore ajouté de pages à vos favoris. Explorez le site et ajoutez vos préférées !
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            Explorer
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {favorites.map((favorite) => (
              <PageCard key={favorite.id} {...favorite} />
            ))}
          </div>

          <div className="flex justify-between mt-6">
            {currentPage > 1 && (
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              >
                Précédent
              </button>
            )}
            {currentPage < totalPages && (
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              >
                Suivant
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default withAuth(FavoritesPage);
