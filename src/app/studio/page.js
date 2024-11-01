"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';
import withAuth from '@/app/hoc/authRequired';
import { FaSignOutAlt, FaSignInAlt, FaCog, FaTag, FaDollarSign, FaClock, FaPlus, FaEllipsisH, FaGlobe, FaEyeSlash, FaBoxOpen } from 'react-icons/fa';
import FooterMenu from '../components/FooterMenu';
import { API_URL } from '../services/authService';
import axiosService from '../services/axiosService';

const PRICE_TYPE_CHOICES = {
    'none': 'Sans Prix',
    'from': 'À partir de',
    'fixed': '',
};

const useMediaQuery = (query) => {
    const [matches, setMatches] = useState(false);
    const [isMediaLoaded, setIsMediaLoaded] = useState(false);

    useEffect(() => {
        const media = window.matchMedia(query);
        if (media.matches !== matches) {
            setMatches(media.matches);
        }
        const listener = () => setMatches(media.matches);
        media.addListener(listener);
        setIsMediaLoaded(true);
        return () => media.removeListener(listener);
    }, [matches, query]);

    return { matches, isMediaLoaded };
};

const UserProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1);
    const router = useRouter();
    const [showFloatingButton, setShowFloatingButton] = useState(true);
    const lastScrollTop = useRef(0);
    const { matches: isDesktop, isMediaLoaded } = useMediaQuery("(min-width: 768px)");

    const fetchProducts = async () => {
        try {
            const response = await axiosService.get(`${API_URL}studio/profile-product/?page=${page}`);
            const newProducts = response.data.products;
            setProducts(prevProducts => [...prevProducts, ...newProducts]);
            setHasMore(response.data.pagination.has_next);
            setPage(prevPage => prevPage + 1);
            setLoading(false);
        } catch (err) {
            console.log('Failed to fetch NBBs',err)
            setError('Failed to fetch NBBs');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const st = window.pageYOffset || document.documentElement.scrollTop;
            if (st > lastScrollTop.current) {
                setShowFloatingButton(false);
            } else {
                setShowFloatingButton(true);
            }
            lastScrollTop.current = st <= 0 ? 0 : st;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleToggleStatus = async (id, currentStatus) => {
        try {
            const response = await axios.post(`${API_URL}studio/toggle-product-status/${id}/`, 
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );
    
            if (response.data.status === 'success') {
                setProducts(prevProducts =>
                    prevProducts.map(product =>
                        product.id === id ? { ...product, status: response.data.new_status } : product
                    )
                );
            } else {
                console.error("Erreur lors de la mise à jour du statut:", response.data.message);
            }
        } catch (error) {
            if (error.response) {
                console.error("Erreur lors de la mise à jour du statut:", error.response.data.message);
            } else {
                console.error("Erreur lors de la mise à jour du statut:", error.message);
            }
        }
    };

    const handleCreateNewProduct = () => {
        router.push("/studio/product/new");
    };

    const handleMoreActions = (code) => {
        router.push(`/studio/product/details/${code}`);
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;

    const renderContent = () => {
        if (loading) {
            return <div className="flex justify-center items-center h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>;
        }

        if (products.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-8">
                    <div className="bg-blue-50 rounded-full p-6 mb-6">
                        <FaBoxOpen className="w-12 h-12 text-blue-500" />
                    </div>
                    
                    <h2 className="text-2xl font-semibold text-gray-900 mb-3 text-center">
                        Aucun NBB pour le moment
                    </h2>
                    
                    <p className="text-gray-600 text-center mb-8 max-w-md">
                        Commencez à créer votre premier NBB. C'est simple et rapide !
                    </p>
                    
                    <button
                        onClick={handleCreateNewProduct}
                        className="inline-flex items-center px-6 py-3 bg-blue-500 text-white font-medium rounded-lg shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
                    >
                        <FaPlus className="w-5 h-5 mr-2" />
                        Créer mon premier NBB
                    </button>

                    <div className="mt-12 grid gap-6 max-w-2xl w-full">
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-medium text-gray-900 mb-2">
                                Qu'est-ce qu'un NBB ?
                            </h3>
                            <p className="text-gray-600 text-sm">
                                Un NBB (Need-Based Business) est un service ou un produit que vous proposez pour répondre à un besoin spécifique.
                            </p>
                        </div>
                        
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-medium text-gray-900 mb-2">
                                Comment commencer ?
                            </h3>
                            <p className="text-gray-600 text-sm">
                                Cliquez sur le bouton "Créer mon premier NBB" et suivez le guide. Vous pourrez définir un titre, ajouter des images et fixer vos tarifs.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <InfiniteScroll
                dataLength={products.length}
                next={fetchProducts}
                hasMore={hasMore}
                loader={<div className="text-center py-4">Loading...</div>}
                endMessage={
                    <p className="text-center py-4 text-gray-500">
                        Vous avez tout vu !
                    </p>
                }
            >
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {products.map((product) => (
                        <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                            <div className="relative w-full pb-[56.25%]">
                                {product.main_image ? (
                                    <img
                                        src={product.main_image}
                                        alt={product.title}
                                        className="absolute top-0 left-0 w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="absolute top-0 left-0 w-full h-full bg-indigo-200 flex items-center justify-center">
                                        <span className="text-gray-500">Pas d'image</span>
                                    </div>
                                )}
                                <span className={`absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded-full ${product.status === 'offline' ? 'bg-gray-200 text-gray-800' : 'bg-green-200 text-green-800'}`}>
                                    {product.status === 'online' ? 'En ligne' : 'Hors ligne'}
                                </span>
                            </div>
                            <div className="p-4 flex-grow flex flex-col justify-end">
                                <h2 className="text-lg font-semibold text-gray-900 truncate mb-2">{product.title}</h2>
                                {product.price_type !== 'none' && (
                                    <div className="flex items-center text-sm text-gray-500 mb-2">
                                        <FaDollarSign className="w-4 h-4 mr-1 flex-shrink-0" />
                                        <span className="truncate">
                                            {PRICE_TYPE_CHOICES[product.price_type]} {product.price} {product.currency}
                                        </span>
                                    </div>
                                )}
                                <div className="flex items-center text-sm text-gray-500 mb-2">
                                    <FaClock className="w-4 h-4 mr-1 flex-shrink-0" />
                                    <span className="truncate">Créé le {formatDate(product.created_at)}</span>
                                </div>
                            </div>

                            <div className="px-4 py-3 flex flex-col space-y-2">
                                <button
                                    onClick={() => handleToggleStatus(product.id, product.status)}
                                    className={`inline-flex items-center justify-center px-3 py-2 border shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 ${
                                        product.status === 'online'
                                            ? 'border-red-300 text-red-700 bg-red-100 hover:bg-red-200 focus:ring-red-500'
                                            : 'border-green-300 text-green-700 bg-green-100 hover:bg-green-200 focus:ring-green-500'
                                    }`}
                                >
                                    {product.status === 'online' ? (
                                        <>
                                            <FaEyeSlash className="w-4 h-4 mr-2" />
                                            Retirer
                                        </>
                                    ) : (
                                        <>
                                            <FaGlobe className="w-4 h-4 mr-2" />
                                            Publier
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={() => handleMoreActions(product.code)}
                                    className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <FaEllipsisH className="w-4 h-4 mr-2" />
                                    Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </InfiniteScroll>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-16">
            <header className="fixed top-0 left-0 right-0 bg-white shadow-sm z-10 px-4 py-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1 className="text-xl font-semibold text-gray-900">Mes NBBs</h1>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 pt-20 pb-4">
                {renderContent()}
            </main>

            <FooterMenu />

            {isMediaLoaded && products.length > 0 && (
                <div
                    className={`fixed transition-all duration-300 ease-in-out z-10 ${
                        showFloatingButton
                            ? isDesktop ? 'bottom-24' : 'bottom-20'
                            : isDesktop ? '-bottom-24' : '-bottom-20'
                    } left-0 right-0 px-8 md:px-0`}
                >
                    <div className={`${isDesktop ? 'w-1/4' : 'w-full'} mx-auto`}>
                        <button
                            onClick={handleCreateNewProduct}
                            className={`w-full bg-blue-500 text-white font-medium text-sm ${
                                isDesktop
                                    ? 'rounded-full py-3 px-5'
                                    : 'rounded-md py-3 px-4'
                            } flex items-center justify-center space-x-2 shadow-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 ease-in-out`}
                        >
                            <FaPlus className="w-5 h-5" />
                            <span>Créer un nouveau NBB</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default withAuth(UserProductsPage);