// components/ServicesList.js
"use client";
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API_URL } from "@/app/services/authService";
import CircularProgress from "@mui/material/CircularProgress";
import { useRouter } from "next/navigation";

const ServicesList = () => {
    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    const fetchServices = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(`${API_URL}services/`);
            setServices(response.data || []);
        } catch (error) {
            console.error("Erreur lors du chargement des services:", error);
            setErrorMessage("Erreur lors du chargement des services.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchServices();
    }, [fetchServices]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen mt-8">
                <CircularProgress />
            </div>
        );
    }

    if (errorMessage) {
        return <p className="text-center text-red-500">{errorMessage}</p>;
    }

    if (services.length === 0) {
        return (
            <div className="flex items-center justify-center w-full min-h-screen text-center">
                <p className="text-xl font-semibold">Aucun service disponible.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-center mb-8">Nos Services</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {services.map((service) => (
                    <div
                        key={service.id}
                        className="bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                        onClick={() => router.push(`/tools/services/${service.slug}`)}
                    >
                        {service.image && (
                            <img
                                src={service.image}
                                alt={service.title}
                                className="w-full h-48 object-cover"
                            />
                        )}
                        <div className="p-4">
                            <h2 className="text-xl font-semibold mb-2">{service.title}</h2>
                            <p className="text-gray-700">{service.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ServicesList;
