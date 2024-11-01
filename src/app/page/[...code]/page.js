"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/app/services/authService';
import axiosService from '@/app/services/axiosService';
import axios from 'axios';
import { Share2, Heart, MessageCircle, ArrowLeft, X, Send } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Parser } from '@alkhipce/editorjs-react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const formatNumber = (number) => {
  if (number >= 1000000) {
    return (number / 1000000).toFixed(1) + 'M';
  } else if (number >= 1000) {
    return (number / 1000).toFixed(1) + 'K';
  } else {
    return number.toString();
  }
};

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const timeDifference = now - date;
  const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

  const suffixes = {
    seconds: ' secondes',
    minutes: ' minutes',
    hours: ' heures',
    days: ' jours',
    weeks: ' semaine',
  };

  if (daysDifference === 7) {
    return `il y a 1 ${suffixes.weeks}`;
  }

  if (daysDifference > 7) {
    return date.toLocaleDateString();
  }

  const hoursDifference = Math.floor(timeDifference / (1000 * 60 * 60));
  const minutesDifference = Math.floor(timeDifference / (1000 * 60));

  if (daysDifference > 0) {
    return `il y a ${daysDifference}${suffixes.days}`;
  } else if (hoursDifference > 0) {
    return `il y a ${hoursDifference}${suffixes.hours}`;
  } else if (minutesDifference > 0) {
    return `il y a ${minutesDifference}${suffixes.minutes}`;
  } else {
    return `à l'instant`;
  }
}

const PageDetails = ({ params }) => {
  const router = useRouter();
  const code = params.code;
  const [page, setPage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [likesCount, setLikesCount] = useState();
  const [pageUrl, setPageUrl] = useState('');
  const { isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const commentsRef = useRef(null);

  useEffect(() => {
    const fetchPageDetails = async () => {
      if (code) {
        try {
          const response = await axios.get(`${API_URL}page/${code}/`);
          setPage(response.data);
          const favoriteResponse = await axiosService.get(`${API_URL}favorites/${code}/`);
          setIsFavorite(favoriteResponse.data.is_favorite);
          setLikesCount(favoriteResponse.data.favorite_count);
          const commentsResponse = await axiosService.get(`${API_URL}pages/${code}/comments/`);
          setComments(commentsResponse.data.comments);
        } catch (error) {
          console.error('Erreur lors du chargement des détails de la page:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchPageDetails();
  }, [code]);

  useEffect(() => {
    if (showComments && commentsRef.current) {
      commentsRef.current.scrollTop = commentsRef.current.scrollHeight;
    }
  }, [comments, showComments]);

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    try {
      if (isFavorite) {
        await axiosService.delete(`${API_URL}favorites/${code}/`);
        setIsFavorite(false);
        setLikesCount((prevCount) => prevCount - 1);
      } else {
        await axiosService.post(`${API_URL}favorites/${code}/`);
        setIsFavorite(true);
        setLikesCount((prevCount) => prevCount + 1);
      }
    } catch (error) {
      console.error('Erreur lors de la gestion des favoris:', error);
    }
  };

  const handleInputChange = (e) => {
    setCommentText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handleCommentSubmit = async () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    try {
      const response = await axiosService.post(`${API_URL}pages/${code}/comments/`, {
        content: commentText,
      });
      setComments([response.data, ...comments]);
      setCommentText('');
    } catch (error) {
      console.error("Erreur lors de l'ajout du commentaire:", error);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPageUrl(`${window.location.origin}/page/${code}`);
    }
  }, [code]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
    } catch (err) {
      console.error('Erreur lors de la copie du lien :', err);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl px-4 py-6">
        <div className="flex justify-between items-center mb-8">
          <Skeleton height={36} width={80} /> {/* Skeleton for back button */}
        </div>
        <div className="mb-8">
          <Skeleton height={40} width="80%" /> {/* Skeleton for title */}
          <Skeleton height={24} width="30%" /> {/* Skeleton for date */}
        </div>
        <Skeleton height={256} width="100%" /> {/* Skeleton for banner image */}
        <div className="prose max-w-none mb-8">
          <Skeleton count={6} /> {/* Skeleton for content */}
        </div>
        <div className="flex justify-between items-center">
          <Skeleton height={40} width={100} /> {/* Skeleton for buttons */}
          {/* <Skeleton height={40} width={100} /> Skeleton for buttons */}
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-3xl font-bold mb-4">Page non trouvée</h1>
        <button
          onClick={() => router.push('/')}
          className="px-4 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col min-h-screen max-w-4xl mx-auto px-4 py-6">
      <button
        onClick={() => router.back()}
        className="bg-transparent mb-6 flex items-center text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="mr-2" size={20} />
        Retour
      </button>

      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{page.title}</h1>
        <div className="flex items-center text-sm text-gray-500">
          <span className="mx-2">•</span>
          <span>{formatDate(page.created_at)}</span>
        </div>
      </header>

      {page.banner && (
        <img
          src={page.banner}
          alt={page.title}
          className="w-full h-64 object-cover rounded-lg mb-8"
        />
      )}

      <div className="prose max-w-none mb-8 flex-grow">
        <Parser data={page.content} />
      </div>

      <footer className="flex justify-between items-center border-t pt-4">
        <div className="flex space-x-4">
          <button
            onClick={toggleFavorite}
            className={` bg-slate-100 relative rounded-full px-4 py-2 flex items-center transition-all ${isFavorite ? 'text-red-500' : 'text-gray-500'
              }`}
          >
            <Heart
              className={`mr-2 ${isFavorite ? 'fill-current' : ''}`}
              size={20}
            />
            <span>{formatNumber(likesCount)}</span>
          </button>

          <button
            onClick={() => setShowComments(true)}
            className="bg-slate-100 rounded-full px-4 py-2 flex items-center text-gray-600 hover:text-blue-500 transition-colors"
          >
            <MessageCircle className="mr-2" size={20} />
            <span>{formatNumber(comments.length)}</span>
          </button>
        </div>

        <button
          onClick={handleShare}
          className="relative rounded-full px-6 py-3 flex items-center bg-blue-500 text-white"
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <Share2 className="mr-2" size={24} />
          Partager
        </button>
      </footer>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 bg-white z-50 overflow-hidden"
          >
            <div className="flex flex-col h-full">
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-xl font-semibold">Commentaires</h2>
                <button className="bg-transparent" onClick={() => setShowComments(false)}>
                  <X size={24} />
                </button>
              </div>
              <div ref={commentsRef} className="flex-grow overflow-y-auto p-4">
                {comments.map((comment, index) => (
                  <div key={index} className="mb-4 last:mb-0">
                    <div className="flex items-start">
                      <div className="flex-grow">
                        <p className="text-sm text-gray-700">{comment.content}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDate(new Date(comment.created_at))}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t">
                <div className="flex items-center">
                  <textarea
                    value={commentText}
                    onChange={handleInputChange}
                    placeholder="Ajouter un commentaire..."
                    className="flex-grow bg-transparent text-sm px-4 rounded-lg focus:outline-none focus:ring-0 resize-none overflow-hidden"
                    style={{ minHeight: '36px', height: '36px' }}
                    rows={1}
                  />

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCommentSubmit}
                    disabled={!commentText.trim()}
                    className="ml-2 p-2 rounded-full bg-blue-500 text-white disabled:opacity-50 transition-transform"
                  >
                    <Send size={20} />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white p-6 rounded-lg shadow-lg text-center"
          >
            <h2 className="text-xl font-semibold mb-4">Connexion requise</h2>
            <p className="mb-4">Vous devez vous connecter pour interagir avec cette page.</p>
            <div className="flex justify-center space-x-4">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/login')}
                className="px-4 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
              >
                Connexion
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowLoginModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-full hover:bg-gray-400 transition-colors"
              >
                Annuler
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PageDetails;
