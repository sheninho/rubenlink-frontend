"use client";
import React, { useEffect, useState, useCallback } from "react";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import Swal from 'sweetalert2';
import axiosService from "@/app/services/axiosService";
import { useRouter } from "next/navigation";
import { API_URL } from "@/app/services/authService";
import { Button } from "@/components/ui/button";
import { IoArrowBack, IoAdd } from 'react-icons/io5';
import { FaEdit, FaInfoCircle, FaEye, FaTrash, FaPause, FaPlay } from 'react-icons/fa';
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const PagesList = () => {
    const [pages, setPages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    const fetchPages = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axiosService.get(`${API_URL}pages/`);
            const apiPages = response.data.map(page => ({
                ...page,
                tags: page.tags.map(tag => tag.name)  // Convertir les objets de tags en chaînes de caractères
            }));
            setPages(apiPages);
            console.log(apiPages);
        } catch (error) {
            console.error("Erreur lors du chargement des pages:", error);
            setErrorMessage("Erreur lors du chargement des pages.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPages();
    }, [fetchPages]);

    const handleCreate = () => {
        router.push('/studio/showcase/new');
    };

    const handleEdit = (id) => {
        router.push(`/studio/pages/edit/${id}`);
    };

    const handleDelete = async (id) => {
        setIsLoading(true);
        try {
            await axiosService.delete(`${API_URL}pages/${id}/`);
            fetchPages();
        } catch (error) {
            console.error("Erreur lors de la suppression de la page:", error);
            setErrorMessage("Erreur lors de la suppression de la page.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'published' ? 'created' : 'published';
        setIsLoading(true);
        try {
            await axiosService.patch(`${API_URL}pages/${id}/`, { status: newStatus });
            fetchPages();
        } catch (error) {
            console.error("Erreur lors de la mise à jour du statut de la page:", error);
            setErrorMessage("Erreur lors de la mise à jour du statut de la page.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewArticle = (id) => {
        router.push(`/pages/${id}`);
    };

    const confirmDelete = (id) => {
        Swal.fire({
            title: 'Confirmer la suppression',
            text: "Êtes-vous sûr de vouloir supprimer cette page ?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer',
            cancelButtonText: 'Annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                handleDelete(id);
                Swal.fire(
                    'Supprimé!',
                    'Votre page a été supprimée.',
                    'success'
                );
            }
        });
    };

    return (
        <div className="bg-gray-100 min-h-screen">
            <header className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <button
                        onClick={() => router.push('/studio')}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                    >
                        <IoArrowBack size={24} />
                    </button>
                    <h1 className="text-2xl font-semibold text-gray-900">Mes Pages</h1>
                    <Button
                        onClick={handleCreate}
                        className="bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center"
                    >
                        <IoAdd size={20} className="mr-2" />
                        Créer
                    </Button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                {isLoading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
                                <Skeleton height={192} />
                                <CardContent className="p-4">
                                    <Skeleton width={`80%`} height={24} className="mb-2" />
                                    <Skeleton width={`60%`} height={16} className="mb-2" />
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {Array.from({ length: 3 }).map((_, tagIndex) => (
                                            <Skeleton key={tagIndex} width={64} height={24} />
                                        ))}
                                    </div>
                                </CardContent>
                                <CardFooter className="bg-gray-50 px-4 py-3">
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {Array.from({ length: 4 }).map((_, buttonIndex) => (
                                            <Skeleton key={buttonIndex} width={100} height={32} />
                                        ))}
                                    </div>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}

                {errorMessage && (
                    <div className="text-center text-red-500 bg-red-100 p-4 rounded-lg shadow">
                        {errorMessage}
                    </div>
                )}

                {!isLoading && !errorMessage && pages.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-xl text-gray-600">Aucune page disponible.</p>
                    </div>
                )}

                {!isLoading && !errorMessage && pages.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pages.map((page) => (
                            <Card key={page.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
                                <img
                                    src={page.banner || "https://picsum.photos/seed/default/800/400"}
                                    alt={page.title}
                                    className="w-full h-48 object-cover"
                                />
                                <CardContent className="p-4">
                                    <div className="flex justify-between items-center mb-2">
                                        <h2 className="text-xl font-semibold mb-2 truncate">{page.title}</h2>
                                        <Badge 
                                            variant={page.status === 'published' ? 'success' : page.status === 'draft' ? 'warning' : 'default'}
                                            className={`px-2 py-1 rounded-full ${page.status === 'published' ? 'bg-green-200 text-green-800' : page.status === 'draft' ? 'bg-yellow-200 text-yellow-800' : 'bg-gray-200 text-gray-800'}`}
                                            style={{ border: '2px solid', borderColor: page.status === 'published' ? '#38a169' : page.status === 'draft' ? '#ecc94b' : '#a0aec0' }}
                                        >
                                            {page.status === 'published' ? (
                                                <>
                                                    En ligne
                                                </>
                                            ) : page.status === 'draft' ? (
                                                <>
                                                    Brouillon
                                                </>
                                            ) : (
                                                <>
                                                    En pause
                                                </>
                                            )}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {page.tags.map((tag, index) => (
                                            <Badge key={index} variant="secondary">{tag}</Badge>
                                        ))}
                                    </div>
                                </CardContent>
                                <CardFooter className="bg-gray-50 px-4 py-3">
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {page.status !== 'draft' && (
                                            <Button variant="outline" size="sm" className="flex items-center" onClick={() => handleToggleStatus(page.id, page.status)}>
                                                {page.status === 'published' ? (
                                                    <>
                                                        <FaPause size={16} className="mr-1" /> Mettre en pause
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaPlay size={16} className="mr-1" /> Mettre en ligne
                                                    </>
                                                )}
                                            </Button>
                                        )}
                                        <Button variant="outline" size="sm" className="flex items-center" onClick={() => handleEdit(page.id)}>
                                            <FaEdit size={16} className="mr-1" /> Editer
                                        </Button>
                                        <Button variant="outline" size="sm" className="flex items-center" onClick={() => handleViewArticle(page.id)}>
                                            <FaEye size={16} className="mr-1" /> Voir la page
                                        </Button>
                                        <Button variant="outline" size="sm" className="flex items-center" onClick={() => confirmDelete(page.id)}>
                                            <FaTrash size={16} className="mr-1" /> Supprimer
                                        </Button>
                                    </div>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default PagesList;
