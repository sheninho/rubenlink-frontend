"use client";
import React, { useEffect, useState, useCallback } from "react";
import axiosService from "@/app/services/axiosService";
import { useRouter } from "next/navigation";
import CircularProgress from "@mui/material/CircularProgress";
import { API_URL } from "@/app/services/authService";
import withAuth from '@/app/hoc/authRequired';
import { Button } from "@/components/ui/button";
import Swal from 'sweetalert2';

const UserPosts = () => {
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();
    const apiUrl = API_URL.replace(/\/$/, "");

    const fetchPosts = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axiosService.get(`${API_URL}user-posts/`);
            setPosts(response.data || []);
            console.log(response.data);
        } catch (error) {
            console.error("Erreur lors du chargement des posts:", error);
            setErrorMessage("Erreur lors du chargement des posts.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Êtes-vous sûr?',
            text: "Vous ne pourrez pas annuler cette action!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            try {
                await axiosService.delete(`${API_URL}user-posts/${id}/delete/`);
                setPosts(posts.filter(post => post.id !== id));
                Swal.fire(
                    'Supprimé!',
                    'Votre article a été supprimé.',
                    'success'
                );
            } catch (error) {
                setErrorMessage('Erreur lors de la suppression de l\'article.');
                Swal.fire(
                    'Erreur!',
                    'Une erreur est survenue lors de la suppression.',
                    'error'
                );
            }
        }
    };

    const handleEdit = (id) => {
        router.push(`/tools/post/edit/${id}`);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-center mb-8">Mes Articles</h1>

            {isLoading && (
                <div className="flex justify-center mt-4">
                    <CircularProgress />
                </div>
            )}

            {errorMessage && (
                <p className="text-center text-red-500">{errorMessage}</p>
            )}

            {posts.length <= 0 && !isLoading && !errorMessage && (
                <div className="flex items-center justify-center w-full min-h-screen text-center">
                    <p className="text-xl font-semibold">Aucun post disponible.</p>
                </div>
            )}

            {!isLoading && !errorMessage && posts.length > 0 && (
                <div className="space-y-8">
                    {posts.map((post) => (
                        <div
                            key={post.id}
                            className="flex bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                        >
                            {post.image && (
                                <div className="w-1/3 relative">
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="absolute top-0 left-0 w-full h-full object-cover"
                                    />
                                </div>
                            )}
                            <div className="w-2/3 p-4 flex flex-col justify-between">
                                <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
                                <div className="mt-auto pt-4">
                                    <div className="flex space-x-4">
                                        <Button onClick={() => handleDelete(post.id)} className="bg-red-500 text-white">Supprimer</Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default withAuth(UserPosts);
