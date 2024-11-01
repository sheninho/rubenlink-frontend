"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { API_URL } from "@/app/services/authService";
import CircularProgress from "@mui/material/CircularProgress";
import { AiOutlineLeft } from "react-icons/ai";
import { Button } from "@/components/ui/button";
import { IoLogoWhatsapp } from "react-icons/io5";

const ServiceDetail = ({ params }) => {
    const [service, setService] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const { slug } = params;
    const router = useRouter();

    useEffect(() => {
        const fetchService = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get(`${API_URL}services/slug/${slug}/`);
                setService(response.data);
                console.log(response.data);
            } catch (error) {
                console.error("Erreur lors du chargement du service:", error);
                setErrorMessage("Erreur lors du chargement du service.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchService();
    }, [slug]);

    const handleWhatsAppClick = () => {
        const whatsappUrl = `https://wa.me/${service.whatsapp_number}?text=${encodeURIComponent(service.whatsapp_message)}`;
        window.open(whatsappUrl, '_blank');
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen mt-8">
                <CircularProgress />
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="flex justify-center items-center min-h-screen mt-8">
                <p className="text-center text-red-500">{errorMessage}</p>
            </div>
        );
    }

    if (!service) {
        return (
            <div className="flex items-center justify-center w-full min-h-screen text-center">
                <p className="text-xl font-semibold">Service non trouvé.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 lg:px-8 lg:py-16">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center space-x-2 cursor-pointer" onClick={() => router.back()}>
                    <AiOutlineLeft className="text-xl" />
                    <span className="text-xl">Retour</span>
                </div>
            </div>
            <div className="bg-white overflow-hidden rounded-lg shadow-lg p-4 md:p-8 lg:p-12">
                {service.image && (
                    <img
                        src={service.image}
                        alt={service.title}
                        className="w-full h-64 object-cover mb-4 rounded-lg"
                    />
                )}
                <h1 className="text-3xl font-bold mb-4">{service.title}</h1>
                <p className="text-lg mb-4">{service.description}</p>
                <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: service.content }} />
                <div className="mt-8 flex justify-center">
                    <Button onClick={handleWhatsAppClick} className="bg-green-500 text-white flex items-center space-x-2 px-6 py-3 rounded-full">
                        <IoLogoWhatsapp className="w-6 h-6" />
                        <span>Réserver ce Service via WhatsApp</span>
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ServiceDetail;
