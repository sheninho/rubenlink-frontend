"use client";
import React, { useEffect, useState, useCallback } from "react";
import axiosService from "@/app/services/axiosService";
import { useRouter } from "next/navigation";
import CircularProgress from "@mui/material/CircularProgress";
import { API_URL } from "@/app/services/authService";
import { Button } from "@/components/ui/button";

const FavoritePosts = () => {
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    const fetchFavoritePosts = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axiosService.get(`${API_URL}favorites/`);
            setPosts(response.data || []);
        } catch (error) {
            console.error("Erreur lors du chargement des posts favoris:", error);
            setErrorMessage("Erreur lors du chargement des posts favoris.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFavoritePosts();
    }, [fetchFavoritePosts]);

    const handleRemoveFavorite = async (id) => {
        try {
            await axiosService.delete(`${API_URL}favorites/${id}/`);
            setPosts(posts.filter(post => post.id !== id));
        } catch (error) {
            setErrorMessage('Erreur lors de la suppression de l\'article des favoris.');
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-center mb-8">Mes Articles Favoris</h1>

            {isLoading && (
                <div className="flex justify-center items-center min-h-screen mt-4">
                    <CircularProgress />
                </div>
            )}

            {errorMessage && (
                <p className="text-center text-red-500">{errorMessage}</p>
            )}

            {posts.length <= 0 && !isLoading && !errorMessage && (
                <div className="flex items-center justify-center w-full min-h-screen text-center">
                    <p className="text-xl font-semibold">Aucun post favori disponible.</p>
                </div>
            )}

            {!isLoading && !errorMessage && posts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {posts.map((post) => (
                        <div
                            key={post.id}
                            className="bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                        >
                            <a href={`/${post.slug}`} className="block">
                                {post.image && (
                                    <div className="relative w-full overflow-hidden" style={{ paddingTop: '56.25%' }}>
                                        <img
                                            src={post.image}
                                            alt={post.title}
                                            className="absolute top-0 left-0 w-full h-full object-cover z-0"
                                        />
                                    </div>
                                )}
                                <div className="p-4">
                                    <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
                                </div>
                            </a>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FavoritePosts;
