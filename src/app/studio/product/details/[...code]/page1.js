// "use client";
// import React, { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import axios from 'axios';
// import { FaSignOutAlt, FaSignInAlt, FaCog, FaTag, FaDollarSign, FaClock, FaPlus, FaEllipsisH, FaGlobe, FaEyeSlash, FaWhatsapp } from 'react-icons/fa';
// import { API_URL } from '@/app/services/authService';
// import { useUniqueCode } from '@/app/hooks/useUniqueCode';

// const PRICE_TYPE_CHOICES = {
//     'none': 'Sans Prix',
//     'from': 'À partir de',
//     'fixed': '',
// };

// const ShowcaseDetailPage = ({ params }) => {
//     const [showcase, setShowcase] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);
//     const { uniqueCode, isLoading: codeLoading } = useUniqueCode();
//     const router = useRouter();
//     const showcaseCode = params.code[0];


//     useEffect(() => {
//         const fetchShowcaseDetails = async () => {
//             if (codeLoading || !uniqueCode || !showcaseCode) return;
//             try {
//                 const response = await axios.get(`${API_URL}studio/showcase-detail/${uniqueCode}/${showcaseCode}/`);
//                 setShowcase(response.data.showcase);
//                 setLoading(false);
//             } catch (err) {
//                 setError('Failed to fetch showcase details');
//                 console.log(err)
//                 setLoading(false);
//             }
//         };

//         fetchShowcaseDetails();
//     }, [uniqueCode, codeLoading, showcaseCode]);

//     const handleToggleStatus = async () => {
//         try {
//             const response = await axios.post(`${API_URL}studio/toggle-showcase-status/${showcase.id}/`,
//                 JSON.stringify({ unique_code: uniqueCode }),
//                 {
//                     headers: {
//                         'Content-Type': 'application/json',
//                     },
//                 }
//             );

//             if (response.data.status === 'success') {
//                 setShowcase(prevShowcase => ({
//                     ...prevShowcase,
//                     status: response.data.new_status
//                 }));
//             } else {
//                 console.error("Erreur lors de la mise à jour du statut:", response.data.message);
//             }
//         } catch (error) {
//             console.error("Erreur lors de la mise à jour du statut:", error.message);
//         }
//     };

//     const formatDate = (dateString) => {
//         const options = { year: 'numeric', month: 'long', day: 'numeric' };
//         return new Date(dateString).toLocaleDateString(undefined, options);
//     };

//     if (codeLoading || loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
//     if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;
//     if (!showcase) return <div className="flex justify-center items-center h-screen">Showcase not found</div>;

//     return (
//         <div className="min-h-screen bg-gray-50 pb-16">
//             <header className="fixed top-0 left-0 right-0 bg-white shadow-sm z-10 px-4 py-4">
//                 <div className="max-w-7xl mx-auto flex justify-between items-center">
//                     <h1 className="text-xl font-semibold text-gray-900">{showcase.title}</h1>
//                 </div>
//             </header>

//             <main className="max-w-7xl mx-auto px-4 pt-20 pb-4">
//                 <div className="bg-white rounded-lg shadow-md overflow-hidden">
//                     <div className="relative w-full pb-[56.25%]">
//                         {showcase.images && showcase.images.length > 0 ? (
//                             <img
//                                 src={showcase.images[0].url}
//                                 alt={showcase.title}
//                                 className="absolute top-0 left-0 w-full h-full object-cover"
//                             />
//                         ) : (
//                             <div className="absolute top-0 left-0 w-full h-full bg-indigo-200 flex items-center justify-center">
//                                 <span className="text-gray-500">Pas d'image</span>
//                             </div>
//                         )}
//                         <span className={`absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded-full ${showcase.status === 'offline' ? 'bg-gray-200 text-gray-800' : 'bg-green-200 text-green-800'}`}>
//                             {showcase.status === 'online' ? 'En ligne' : 'Hors ligne'}
//                         </span>
//                     </div>

//                     <div className="p-4">
//                         <h2 className="text-2xl font-semibold text-gray-900 mb-2">{showcase.title}</h2>

//                         {showcase.price_type !== 'none' && (
//                             <div className="flex items-center text-lg text-gray-700 mb-2">
//                                 <FaDollarSign className="w-5 h-5 mr-2 flex-shrink-0" />
//                                 <span>
//                                     {PRICE_TYPE_CHOICES[showcase.price_type]} {showcase.price} {showcase.currency}
//                                 </span>
//                             </div>
//                         )}

//                         <div className="flex items-center text-sm text-gray-500 mb-4">
//                             <FaClock className="w-4 h-4 mr-2 flex-shrink-0" />
//                             <span>Créé le {formatDate(showcase.created_at)}</span>
//                         </div>

//                         <div className="mb-4">
//                             <h3 className="text-lg font-semibold mb-2">Description</h3>
//                             <p className="text-gray-700">{showcase.content}</p>
//                         </div>

//                         {showcase.tags && showcase.tags.length > 0 && (
//                             <div className="mb-4">
//                                 <h3 className="text-lg font-semibold mb-2">Tags</h3>
//                                 <div className="flex flex-wrap gap-2">
//                                     {showcase.tags.map(tag => (
//                                         <span key={tag.id} className="inline-flex items-center p-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
//                                             <FaTag className="w-3 h-3 mr-1" />
//                                             {tag.name}
//                                         </span>
//                                     ))}
//                                 </div>
//                             </div>
//                         )}

//                         {showcase.whatsapp_cta && (
//                             <div className="mt-4">
//                                 <a
//                                     href={`https://wa.me/${showcase.whatsapp_cta.number}?text=${encodeURIComponent(showcase.whatsapp_cta.pre_filled_text)}`}
//                                     target="_blank"
//                                     rel="noopener noreferrer"
//                                     className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
//                                 >
//                                     <FaWhatsapp className="w-5 h-5 mr-2" />
//                                     {showcase.whatsapp_cta.button_label}
//                                 </a>
//                             </div>
//                         )}
//                     </div>

//                     <div className="px-4 py-3 bg-gray-50 flex justify-between">
//                         <button
//                             onClick={handleToggleStatus}
//                             className={`inline-flex items-center justify-center px-4 py-2 border shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 ${showcase.status === 'online'
//                                     ? 'border-red-300 text-red-700 bg-red-100 hover:bg-red-200 focus:ring-red-500'
//                                     : 'border-green-300 text-green-700 bg-green-100 hover:bg-green-200 focus:ring-green-500'
//                                 }`}
//                         >
//                             {showcase.status === 'online' ? (
//                                 <>
//                                     <FaEyeSlash className="w-4 h-4 mr-2" />
//                                     Retirer
//                                 </>
//                             ) : (
//                                 <>
//                                     <FaGlobe className="w-4 h-4 mr-2" />
//                                     Publier
//                                 </>
//                             )}
//                         </button>
//                         <button
//                             onClick={() => router.push(`/studio/edit-showcase/${showcase.id}`)}
//                             className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                         >
//                             <FaCog className="w-4 h-4 mr-2" />
//                             Modifier
//                         </button>
//                     </div>
//                 </div>
//             </main>
//         </div>
//     );
// };

// export default ShowcaseDetailPage;

"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/app/services/authService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from '@/lib/utils';
import { FaChevronLeft, FaEdit, FaEye, FaCheck, FaTrash, FaArrowUp, FaArrowDown, FaStar, FaUpload, FaTimes } from 'react-icons/fa';
import { ChevronsUpDown } from "lucide-react";
import { CgSpinner } from 'react-icons/cg';

const ShowcaseDetailPage = ({ params }) => {
    const [showcase, setShowcase] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        fetchShowcaseDetails();
    }, [params.id]);

    const fetchShowcaseDetails = async () => {
        try {
            const response = await axiosService.get(`${API_URL}showcases/${params.id}/`);
            setShowcase(response.data);
        } catch (error) {
            setError("Erreur lors du chargement des détails du showcase.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdate = (updatedData) => {
        setShowcase(prevShowcase => ({ ...prevShowcase, ...updatedData }));
    };

    if (isLoading) return <div>Chargement...</div>;
    if (error) return <div>{error}</div>;
    if (!showcase) return <div>Showcase non trouvé.</div>;

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <Button
                                onClick={() => router.back()}
                                variant="ghost"
                                className="mr-4 text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <FaChevronLeft className="mr-2" /> Retour
                            </Button>
                            <h1 className="text-xl font-semibold text-gray-900 truncate max-w-md sm:max-w-lg md:max-w-xl">
                                {showcase?.title || 'Détails du showcase'}
                            </h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            {showcase?.status && (
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${showcase.status === 'online' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                    }`}>
                                    {showcase.status === 'online' ? 'En ligne' : 'Hors ligne'}
                                </span>
                            )}
                            <Button
                                onClick={() => showcase?.id && window.open(`/marketplace/${showcase.id}`, '_blank')}
                                className="bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                                disabled={!showcase?.id}
                            >
                                <FaEye className="mr-2" /> Voir sur la marketplace
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0 space-y-6">
                    <ShowcaseStatusSection showcase={showcase} onUpdate={handleUpdate} />
                    <MainInfoSection showcase={showcase} onUpdate={handleUpdate} />
                    <PricingSection showcase={showcase} onUpdate={handleUpdate} />
                    <TagsSection showcase={showcase} onUpdate={handleUpdate} />
                    <ImagesSection showcase={showcase} onUpdate={handleUpdate} />
                    <WhatsAppCTASection showcase={showcase} onUpdate={handleUpdate} />
                </div>
            </main>
        </div>
    );
};

const ShowcaseStatusSection = ({ showcase, onUpdate }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleStatusChange = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const newStatus = showcase.status === 'online' ? 'offline' : 'online';
            const response = await axiosService.patch(`${API_URL}showcases/${showcase.id}/update-status/`, {
                status: newStatus,
            });
            onUpdate({ status: response.data.status });
            setMessage({ type: 'success', text: `Statut mis à jour: ${response.data.status}` });
        } catch (error) {
            console.error("Erreur lors de la mise à jour du statut:", error);
            setMessage({ type: 'error', text: error.response?.data?.error || "Erreur lors de la mise à jour du statut" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="p-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold">Statut du showcase</h2>
                    <Button
                        onClick={handleStatusChange}
                        disabled={isLoading}
                        className={`${showcase.status === 'online' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} text-white`}
                    >
                        {isLoading ? <CgSpinner className="animate-spin mr-2" /> : null}
                        {showcase.status === 'online' ? 'Mettre hors ligne' : 'Mettre en ligne'}
                    </Button>
                </div>
                {message && (
                    <div className={`mt-4 p-2 rounded ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

const MainInfoSection = ({ showcase, onUpdate }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editedInfo, setEditedInfo] = useState({
        title: showcase.title,
        description: showcase.description,
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditedInfo(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: null }));
    };

    const validate = () => {
        const newErrors = {};
        if (!editedInfo.title.trim()) newErrors.title = "Le titre est requis";
        if (!editedInfo.description.trim()) newErrors.description = "La description est requise";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setIsLoading(true);
        setMessage(null);
        try {
            const response = await axiosService.patch(`${API_URL}showcases/${showcase.id}/update-main-info/`, editedInfo);
            onUpdate(response.data);
            setIsDialogOpen(false);
            setMessage({ type: 'success', text: 'Informations mises à jour avec succès' });
        } catch (error) {
            console.error("Erreur lors de la mise à jour des informations principales:", error);
            setMessage({ type: 'error', text: error.response?.data?.error || "Erreur lors de la mise à jour des informations" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Informations principales</h2>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button><FaEdit className="mr-2" /> Modifier</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Modifier les informations principales</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <label htmlFor="title" className="text-right">Titre</label>
                                    <div className="col-span-3">
                                        <Input
                                            id="title"
                                            name="title"
                                            value={editedInfo.title}
                                            onChange={handleChange}
                                            className={errors.title ? 'border-red-500' : ''}
                                        />
                                        {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 items-start gap-4">
                                    <label htmlFor="description" className="text-right pt-2">Description</label>
                                    <div className="col-span-3">
                                        <Textarea
                                            id="description"
                                            name="description"
                                            value={editedInfo.description}
                                            onChange={handleChange}
                                            className={errors.description ? 'border-red-500' : ''}
                                            rows={5}
                                        />
                                        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleSubmit} disabled={isLoading}>
                                    {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                {message && (
                    <div className={`mb-4 p-2 rounded ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}
                <p><strong>Titre:</strong> {showcase.title}</p>
                <p><strong>Description:</strong> {showcase.description}</p>
            </CardContent>
        </Card>
    );
};

const PricingSection = ({ showcase, onUpdate }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editedPricing, setEditedPricing] = useState({
        price_type: showcase.price_type,
        price: showcase.price,
        currency: showcase.currency
    });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditedPricing(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const response = await axiosService.patch(`${API_URL}showcases/${showcase.id}/update-pricing/`, editedPricing);
            onUpdate(response.data);
            setIsDialogOpen(false);
            setMessage({ type: 'success', text: 'Tarification mise à jour avec succès' });
        } catch (error) {
            console.error("Erreur lors de la mise à jour de la tarification:", error);
            setMessage({ type: 'error', text: error.response?.data?.error || "Une erreur est survenue lors de la mise à jour" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Tarification</h2>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button><FaEdit className="mr-2" /> Modifier</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Modifier la tarification</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <label htmlFor="price_type" className="text-right">Type de prix</label>
                                    <select
                                        id="price_type"
                                        name="price_type"
                                        value={editedPricing.price_type}
                                        onChange={handleChange}
                                        className="col-span-3"
                                    >
                                        <option value="none">Sans Prix</option>
                                        <option value="from">À partir de</option>
                                        <option value="fixed">Prix Fixe</option>
                                    </select>
                                </div>
                                {editedPricing.price_type !== 'none' && (
                                    <>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <label htmlFor="price" className="text-right">Prix</label>
                                            <Input
                                                id="price"
                                                name="price"
                                                type="number"
                                                value={editedPricing.price}
                                                onChange={handleChange}
                                                className="col-span-3"
                                            />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <label htmlFor="currency" className="text-right">Devise</label>
                                            <select
                                                id="currency"
                                                name="currency"
                                                value={editedPricing.currency}
                                                onChange={handleChange}
                                                className="col-span-3"
                                            >
                                                <option value="XOF">Franc CFA</option>
                                                <option value="EUR">Euro</option>
                                                <option value="USD">Dollar US</option>
                                            </select>
                                        </div>
                                    </>
                                )}
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={isLoading}
                                    className="relative"
                                >
                                    {isLoading && (
                                        <CgSpinner className="animate-spin absolute left-2" />
                                    )}
                                    <span className={isLoading ? 'ml-6' : ''}>
                                        {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
                                    </span>
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                {message && (
                    <div className={`mb-4 p-2 rounded ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}
                <p><strong>Type de prix:</strong> {showcase.price_type === 'none' ? 'Sans Prix' : showcase.price_type === 'from' ? 'À partir de' : 'Prix Fixe'}</p>
                {showcase.price_type !== 'none' && (
                    <>
                        <p><strong>Prix:</strong> {showcase.price} {showcase.currency}</p>
                    </>
                )}
            </CardContent>
        </Card>
    );
};

const TagsSection = ({ showcase, onUpdate }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [tags, setTags] = useState(showcase.tags || []);
    const [newTag, setNewTag] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleAddTag = () => {
        if (newTag.trim() && !tags.includes(newTag.trim())) {
            setTags([...tags, newTag.trim()]);
            setNewTag('');
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const response = await axiosService.patch(`${API_URL}showcases/${showcase.id}/update-tags/`, { tags });
            onUpdate({ tags: response.data.tags });
            setIsDialogOpen(false);
            setMessage({ type: 'success', text: 'Tags mis à jour avec succès' });
        } catch (error) {
            console.error("Erreur lors de la mise à jour des tags:", error);
            setMessage({ type: 'error', text: error.response?.data?.error || "Une erreur est survenue lors de la mise à jour" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Tags</h2>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button><FaEdit className="mr-2" /> Modifier</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Gérer les tags</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="flex items-center gap-2">
                                    <Input
                                        value={newTag}
                                        onChange={(e) => setNewTag(e.target.value)}
                                        placeholder="Nouveau tag"
                                    />
                                    <Button onClick={handleAddTag}>Ajouter</Button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {tags.map((tag, index) => (
                                        <div key={index} className="bg-gray-200 rounded-full px-3 py-1 flex items-center">
                                            {tag}
                                            <Button
                                                onClick={() => handleRemoveTag(tag)}
                                                variant="ghost"
                                                size="sm"
                                                className="ml-2 text-red-500"
                                            >
                                                <FaTimes />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={isLoading}
                                    className="relative"
                                >
                                    {isLoading && (
                                        <CgSpinner className="animate-spin absolute left-2" />
                                    )}
                                    <span className={isLoading ? 'ml-6' : ''}>
                                        {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
                                    </span>
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                {message && (
                    <div className={`mb-4 p-2 rounded ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}
                <div className="flex flex-wrap gap-2">
                    {showcase.tags.map((tag, index) => (
                        <span key={index} className="bg-gray-200 rounded-full px-3 py-1">
                            {tag}
                        </span>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

const ImagesSection = ({ showcase, onUpdate }) => {
    const [images, setImages] = useState(showcase.images || []);
    const [newImages, setNewImages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleFileUpload = useCallback((event) => {
        const files = Array.from(event.target.files);
        handleNewFiles(files);
    }, []);

    const handleNewFiles = (files) => {
        const newImagePreviews = files.map(file => ({
            id: `new-${Date.now()}-${file.name}`,
            file: file,
            url: URL.createObjectURL(file)
        }));
        setNewImages(prevNewImages => [...prevNewImages, ...newImagePreviews]);
    };

    const handleDeleteImage = (imageId) => {
        setImages(prevImages => prevImages.filter(img => img.id !== imageId));
        setNewImages(prevNewImages => prevNewImages.filter(img => img.id !== imageId));
    };

    const handleMoveImage = (index, direction) => {
        const newImages = [...images];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
        setImages(newImages);
    };

    const handleSaveChanges = async () => {
        setIsLoading(true);
        setMessage(null);

        try {
            const formData = new FormData();
            const imageData = images.map((img, index) => ({
                id: img.id,
                order: index
            }));
            formData.append('image_data', JSON.stringify(imageData));

            newImages.forEach(img => {
                formData.append(img.id, img.file);
            });

            const response = await axiosService.post(`${API_URL}showcases/${showcase.id}/manage-images/`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setImages(response.data.images);
            setNewImages([]);
            setMessage({ type: 'success', text: 'Images mises à jour avec succès' });
            onUpdate({ images: response.data.images });
        } catch (error) {
            console.error("Erreur lors de la sauvegarde des images:", error);
            setMessage({ type: 'error', text: error.response?.data?.error || "Une erreur est survenue lors de la sauvegarde" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Images</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {[...images, ...newImages].map((image, index) => (
                        <div key={image.id} className="relative">
                            <img
                                src={image.url}
                                alt={`Image ${index + 1}`}
                                className="w-full h-32 object-cover rounded-md"
                            />
                            <div className="absolute top-0 right-0 p-1">
                                <Button onClick={() => handleDeleteImage(image.id)} variant="destructive" size="sm">
                                    <FaTimes />
                                </Button>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 flex justify-between p-1">
                                <Button onClick={() => handleMoveImage(index, 'up')} disabled={index === 0} size="sm">
                                    <FaArrowUp />
                                </Button>
                                <Button onClick={() => handleMoveImage(index, 'down')} disabled={index === images.length - 1} size="sm">
                                    <FaArrowDown />
                                </Button>
                            </div>
                            {index === 0 && (
                                <div className="absolute top-0 left-0 p-1">
                                    <Button disabled={true} size="sm">
                                        <FaStar className="text-yellow-500" title="Image principale" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div className="mt-4">
                    <Input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileUpload}
                    />
                </div>
                <Button onClick={handleSaveChanges} disabled={isLoading} className="mt-4">
                    {isLoading ? <CgSpinner className="animate-spin mr-2" /> : null}
                    Sauvegarder les modifications
                </Button>
                {message && (
                    <div className={`mt-4 p-2 rounded ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

const WhatsAppCTASection = ({ showcase, onUpdate }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editedCTA, setEditedCTA] = useState({
        number: showcase.whatsapp_cta?.number || '',
        pre_filled_text: showcase.whatsapp_cta?.pre_filled_text || '',
        button_label: showcase.whatsapp_cta?.button_label || ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditedCTA(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const response = await axiosService.patch(`${API_URL}showcases/${showcase.id}/update-whatsapp-cta/`, editedCTA);
            onUpdate({ whatsapp_cta: response.data });
            setIsDialogOpen(false);
            setMessage({ type: 'success', text: 'WhatsApp CTA mis à jour avec succès' });
        } catch (error) {
            console.error("Erreur lors de la mise à jour du WhatsApp CTA:", error);
            setMessage({ type: 'error', text: error.response?.data?.error || "Une erreur est survenue lors de la mise à jour" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="mb-6">
            <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">WhatsApp CTA</h2>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button><FaEdit className="mr-2" /> Modifier</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Modifier le WhatsApp CTA</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <label htmlFor="number" className="text-right">Numéro</label>
                                    <Input
                                        id="number"
                                        name="number"
                                        value={editedCTA.number}
                                        onChange={handleChange}
                                        className="col-span-3"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <label htmlFor="pre_filled_text" className="text-right">Message pré-rempli</label>
                                    <Textarea
                                        id="pre_filled_text"
                                        name="pre_filled_text"
                                        value={editedCTA.pre_filled_text}
                                        onChange={handleChange}
                                        className="col-span-3"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <label htmlFor="button_label" className="text-right">Texte du bouton</label>
                                    <Input
                                        id="button_label"
                                        name="button_label"
                                        value={editedCTA.button_label}
                                        onChange={handleChange}
                                        className="col-span-3"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={isLoading}
                                    className="relative"
                                >
                                    {isLoading && (
                                        <CgSpinner className="animate-spin absolute left-2" />
                                    )}
                                    <span className={isLoading ? 'ml-6' : ''}>
                                        {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
                                    </span>
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                {message && (
                    <div className={`mb-4 p-2 rounded ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}
                <p><strong>Numéro:</strong> {showcase.whatsapp_cta?.number || 'Non défini'}</p>
                <p><strong>Message pré-rempli:</strong> {showcase.whatsapp_cta?.pre_filled_text || 'Non défini'}</p>
                <p><strong>Texte du bouton:</strong> {showcase.whatsapp_cta?.button_label || 'Non défini'}</p>
            </CardContent>
        </Card>
    );
};

// const ShowcaseDetailPage = ({ params }) => {
//     const [showcase, setShowcase] = useState(null);
//     const [isLoading, setIsLoading] = useState(true);
//     const [error, setError] = useState('');
//     const router = useRouter();

//     useEffect(() => {
//         fetchShowcaseDetails();
//     }, [params.id]);

//     const fetchShowcaseDetails = async () => {
//         try {
//             const response = await axiosService.get(`${API_URL}showcases/${params.id}/`);
//             setShowcase(response.data);
//         } catch (error) {
//             setError("Erreur lors du chargement des détails du showcase.");
//             console.error(error);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleUpdate = (updatedData) => {
//         setShowcase(prevShowcase => ({ ...prevShowcase, ...updatedData }));
//     };

//     if (isLoading) return <div>Chargement...</div>;
//     if (error) return <div>{error}</div>;
//     if (!showcase) return <div>Showcase non trouvé.</div>;

//     return (
//         <div className="min-h-screen bg-gray-100">
//             <header className="bg-white shadow-sm sticky top-0 z-10">
//                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <div className="flex items-center justify-between h-16">
//                         <div className="flex items-center">
//                             <Button
//                                 onClick={() => router.back()}
//                                 variant="ghost"
//                                 className="mr-4 text-gray-600 hover:text-gray-900 transition-colors"
//                             >
//                                 <FaChevronLeft className="mr-2" /> Retour
//                             </Button>
//                             <h1 className="text-xl font-semibold text-gray-900 truncate max-w-md sm:max-w-lg md:max-w-xl">
//                                 {showcase?.title || 'Détails du showcase'}
//                             </h1>
//                         </div>
//                         <div className="flex items-center space-x-4">
//                             {showcase?.status && (
//                                 <span className={`px-2 py-1 text-xs font-medium rounded-full ${
//                                     showcase.status === 'online' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
//                                 }`}>
//                                     {showcase.status === 'online' ? 'En ligne' : 'Hors ligne'}
//                                 </span>
//                             )}
//                             <Button
//                                 onClick={() => showcase?.id && window.open(`/marketplace/${showcase.id}`, '_blank')}
//                                 className="bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
//                                 disabled={!showcase?.id}
//                             >
//                                 <FaEye className="mr-2" /> Voir sur la marketplace
//                             </Button>
//                         </div>
//                     </div>
//                 </div>
//             </header>

//             <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
//                 <div className="px-4 py-6 sm:px-0 space-y-6">
//                     <ShowcaseStatusSection showcase={showcase} onUpdate={handleUpdate} />
//                     <MainInfoSection showcase={showcase} onUpdate={handleUpdate} />
//                     <PricingSection showcase={showcase} onUpdate={handleUpdate} />
//                     <TagsSection showcase={showcase} onUpdate={handleUpdate} />
//                     <ImagesSection showcase={showcase} onUpdate={handleUpdate} />
//                     <WhatsAppCTASection showcase={showcase} onUpdate={handleUpdate} />
//                 </div>
//             </main>
//         </div>
//     );
// };

export default ShowcaseDetailPage;