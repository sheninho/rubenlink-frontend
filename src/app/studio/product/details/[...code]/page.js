"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FaEye, FaTrash, FaGlobe, FaEyeSlash, FaTag, FaWhatsapp, FaChevronLeft } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

// Composant principal fusionné
const ShowcaseDetail = ({ params }) => {
    const [showcase, setShowcase] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const router = useRouter();

    const fetchShowcase = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await axiosService.get(`${API_URL}showcases/${params.id}/`);
            setShowcase(response.data);
        } catch (error) {
            setError(error.response?.data?.message || "Une erreur est survenue");
            console.error("Erreur lors du chargement du showcase:", error);
        } finally {
            setIsLoading(false);
        }
    }, [params.id]);

    useEffect(() => {
        fetchShowcase();
    }, [fetchShowcase]);

    const handleUpdate = async (updatedData) => {
        try {
            const response = await axiosService.patch(
                `${API_URL}showcases/${params.id}/`, 
                updatedData
            );
            setShowcase(prev => ({ ...prev, ...response.data }));
            
            Swal.fire({
                title: 'Succès!',
                text: 'Modifications enregistrées',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (error) {
            console.error("Erreur lors de la mise à jour:", error);
            Swal.fire({
                title: 'Erreur',
                text: error.response?.data?.message || "Une erreur est survenue",
                icon: 'error'
            });
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <CgSpinner className="animate-spin w-8 h-8 text-gray-500" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="bg-red-100 text-red-700 p-4 rounded-lg">
                    {error}
                </div>
            </div>
        );
    }

    if (!showcase) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-gray-500">
                    Showcase non trouvé
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Header showcase={showcase} onUpdate={handleUpdate} />
            <div className="bg-gray-50 min-h-screen p-6 space-y-6 py-8">
                <StatusSection showcase={showcase} onUpdate={handleUpdate} />
                <MainInfoSection showcase={showcase} onUpdate={handleUpdate} />
                <PriceSection showcase={showcase} onUpdate={handleUpdate} />
                <WhatsAppSection showcase={showcase} onUpdate={handleUpdate} />
                <ImagesSection showcase={showcase} onUpdate={handleUpdate} />
                
                {/* <TagsSection  showcase={showcase} onUpdate={handleUpdate} />
                <StatsSection  showcase={showcase} onUpdate={handleUpdate} /> */}
            </div>
        </div>
    );
};

// Header Component
const Header = () => {
    const router = useRouter();
    return (
        <header className="bg-white shadow-sm sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Button
                        onClick={() => router.back()}
                        variant="ghost"
                        className="group relative flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-all duration-200 ease-in-out"
                    >
                        <FaChevronLeft className="mr-2 h-4 w-4 transform group-hover:-translate-x-1 transition-transform duration-200" />
                        <span className="relative">
                            Retour
                            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gray-900 group-hover:w-full transition-all duration-200"></span>
                        </span>
                    </Button>
                </div>
            </div>
        </header>
    );
};

// Status Section Component
const StatusSection = ({ showcase, onUpdate }) => {
    const handleStatusChange = () => {
        const newStatus = showcase.status === "online" ? "offline" : "online";
        onUpdate({ status: newStatus });
    };

    return (
        <div className="bg-white p-6 shadow-md rounded-md flex justify-between items-center">
            <h2 className="text-xl font-semibold">Statut du Showcase</h2>
            <div className="space-x-4">
                <Button onClick={handleStatusChange} className={`text-white ${showcase.status === "online" ? "bg-red-500" : "bg-green-500"}`}>
                    {showcase.status === "online" ? <FaEyeSlash className="mr-2" /> : <FaGlobe className="mr-2" />}
                    {showcase.status === "online" ? "Mettre hors ligne" : "Mettre en ligne"}
                </Button>
                {showcase.status === "online" && (
                    <Button onClick={() => window.open(`/marketplace/${showcase.id}`, "_blank")} className="bg-indigo-600 text-white">
                        <FaEye className="mr-2" /> Voir sur la marketplace
                    </Button>
                )}
            </div>
        </div>
    );
};

// Main Info Section Component
const MainInfoSection = ({ showcase, onUpdate }) => (
    <div className="space-y-6">
        <div className="bg-white p-6 shadow-md rounded-md">
            <h2 className="text-xl font-semibold mb-4">Titre</h2>
            <Input
                value={showcase.title}
                onChange={(e) => onUpdate({ title: e.target.value })}
                placeholder="Titre du Showcase"
            />
        </div>
        <div className="bg-white p-6 shadow-md rounded-md">
            <h2 className="text-xl font-semibold mb-4">Description</h2>
            <Textarea
                value={showcase.description}
                onChange={(e) => onUpdate({ description: e.target.value })}
                placeholder="Description du Showcase"
            />
        </div>
    </div>
);

// Price Section Component
const PriceSection = ({ showcase, onUpdate }) => (
    <div className="bg-white p-6 shadow-md rounded-md">
        <h2 className="text-xl font-semibold mb-4">Détails du Prix</h2>
        <div className="grid grid-cols-2 gap-4">
            <select
                value={showcase.price_type}
                onChange={(e) => onUpdate({ price_type: e.target.value })}
                className="border p-2 rounded-md"
            >
                <option value="none">Sans Prix</option>
                <option value="fixed">Prix Fixe</option>
                <option value="from">À partir de</option>
            </select>
            <Input
                type="number"
                value={showcase.price}
                onChange={(e) => onUpdate({ price: e.target.value })}
                placeholder="Prix"
                disabled={showcase.price_type === "none"}
            />
            <select
                value={showcase.currency}
                onChange={(e) => onUpdate({ currency: e.target.value })}
                className="border p-2 rounded-md"
            >
                <option value="XOF">Franc CFA</option>
                <option value="EUR">Euro</option>
                <option value="USD">Dollar US</option>
            </select>
        </div>
    </div>
);

// WhatsApp Section Component
const WhatsAppSection = ({ showcase, onUpdate }) => (
    <div className="bg-white p-6 shadow-md rounded-md">
        <h2 className="text-xl font-semibold mb-4">WhatsApp CTA</h2>
        <div className="space-y-4">
            <Input
                value={showcase.whatsapp_cta.number}
                onChange={(e) => onUpdate({
                    whatsapp_cta: { ...showcase.whatsapp_cta, number: e.target.value }
                })}
                placeholder="Numéro WhatsApp"
            />
            <Textarea
                value={showcase.whatsapp_cta.pre_filled_text}
                onChange={(e) => onUpdate({
                    whatsapp_cta: { ...showcase.whatsapp_cta, pre_filled_text: e.target.value }
                })}
                placeholder="Texte pré-rempli"
            />
            <Input
                value={showcase.whatsapp_cta.button_label}
                onChange={(e) => onUpdate({
                    whatsapp_cta: { ...showcase.whatsapp_cta, button_label: e.target.value }
                })}
                placeholder="Label du bouton"
            />
        </div>
    </div>
);

// Images Section Component
const ImagesSection = ({ showcase, onUpdate }) => (
    <div className="bg-white p-6 shadow-md rounded-md">
        <h2 className="text-xl font-semibold mb-4">Images</h2>
        <div className="grid grid-cols-2 gap-4">
            {showcase.images.map((image, index) => (
                <div key={image.id} className="relative">
                    <img src={image.url} alt={`Image ${index}`} className="w-full h-40 object-cover rounded-md" />
                    <Button
                        onClick={() => onUpdate({
                            images: showcase.images.filter((_, i) => i !== index)
                        })}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1"
                    >
                        <FaTrash />
                    </Button>
                </div>
            ))}
            <Input
                type="file"
                onChange={(e) => onUpdate({
                    images: [...showcase.images, {
                        id: Date.now(),
                        url: URL.createObjectURL(e.target.files[0])
                    }]
                })}
            />
        </div>
    </div>
);



// Main Component
const TagsSection = ({ tags }) => (
    <div className="bg-white p-6 shadow-md rounded-md">
        <h2 className="text-xl font-semibold mb-4">Tags</h2>
        <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                    <FaTag className="inline-block mr-2" /> {tag}
                </span>
            ))}
        </div>
    </div>
);

// Composant pour les statistiques
const StatsSection = ({ stats }) => (
    <div className="bg-white p-6 shadow-md rounded-md">
        <h2 className="text-xl font-semibold mb-4">Statistiques</h2>
        <ul className="space-y-2">
            <li>Visites : {stats.visits}</li>
            <li>Favoris : {stats.favorites}</li>
            <li>Partages : {stats.shares}</li>
        </ul>
    </div>
);

export default ShowcaseDetail;