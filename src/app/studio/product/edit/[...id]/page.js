"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IoArrowBack, IoSave, IoAddCircleOutline, IoTrashOutline, IoCloudUpload } from 'react-icons/io5';
import { TagsInput } from 'react-tag-input-component';
import axiosService from '@/app/services/axiosService';
import withAuth from '@/app/hoc/authRequired';
import Swal from 'sweetalert2';

const EditInfoPage = ({ params }) => {
    const router = useRouter();
    const pageId = params.id;
    const [initialPage, setInitialPage] = useState(null);
    const [page, setPage] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [existingBanner, setExistingBanner] = useState(null); // Nouveau: Stocker l'ancienne bannière
    const [errorMessage, setErrorMessage] = useState('');
    const [tagsError, setTagsError] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const isPageModified = () => {
        return JSON.stringify(initialPage) !== JSON.stringify(page);
    };

    useEffect(() => {
        if (pageId) {
            fetchPageData();
        }
    }, [pageId]);

    const fetchPageData = async () => {
        try {
            const response = await axiosService.get(`pages/${pageId}/`);
            const pageData = response.data;
            const formattedPageData = {
                ...pageData,
                tags: pageData.tags.map(tag => tag.name),
                banner: null,
                whatsapp_ctas: pageData.whatsapp_ctas.map(cta => ({
                    number: cta.number,
                    pre_filled_text: cta.pre_filled_text,
                    button_label: cta.button_label,
                }))
            };
            setPage(formattedPageData);
            setInitialPage(formattedPageData);
            setBannerPreview(pageData.banner);
            setExistingBanner(pageData.banner); // Nouveau: stocker l'URL de la bannière existante
            setIsLoading(false);
        } catch (error) {
            console.error('Erreur lors du chargement de la page:', error);
            setErrorMessage('Erreur lors du chargement de la page. Veuillez réessayer.');
            setIsLoading(false);
        }
    };

    const handleChange = (e, index = null) => {
        const { name, value } = e.target;
        if (index !== null) {
            setPage(prev => {
                const whatsapp_ctas = [...prev.whatsapp_ctas];
                const ctaField = name.split('.')[1];
                whatsapp_ctas[index][ctaField] = value;
                return { ...prev, whatsapp_ctas };
            });
        } else {
            setPage(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleTagsChange = (tags) => {
        setTagsError('');
        setPage(prev => ({ ...prev, tags }));
    };

    const handleTagsValidation = (tag, existingTags) => {
        if (existingTags.length >= 10) {
            setTagsError('Vous ne pouvez ajouter que jusqu\'à 10 tags.');
            return false;
        }
        if (!/^[a-z0-9]+$/.test(tag)) {
            setTagsError('Les tags ne peuvent contenir que des lettres minuscules et des chiffres.');
            return false;
        }
        return true;
    };

    const handleCurrencyChange = (value) => {
        setPage(prev => ({ ...prev, currency: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setPage(prev => ({ ...prev, banner: file }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setBannerPreview(reader.result);
            };
            reader.readAsDataURL(file);
            setErrorMessage('');
            setExistingBanner(null); // Nouveau: Si une nouvelle bannière est sélectionnée, l'ancienne est réinitialisée
        } else {
            setBannerPreview(null);
        }
    };

    const handleAddCTA = () => {
        setPage(prev => ({
            ...prev,
            whatsapp_ctas: [...prev.whatsapp_ctas, { number: '', pre_filled_text: '', button_label: '' }]
        }));
    };

    const handleRemoveCTA = (index) => {
        setPage(prev => ({
            ...prev,
            whatsapp_ctas: prev.whatsapp_ctas.filter((_, i) => i !== index)
        }));
    };

    const handleUnsavedChanges = async () => {
        if (isPageModified()) {
            const result = await Swal.fire({
                title: 'Modifications non sauvegardées !',
                text: 'Vous avez apporté des modifications qui ne sont pas encore enregistrées. Voulez-vous vraiment quitter cette page sans les sauvegarder ?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Quitter',
                cancelButtonText: 'Rester'
            });
    
            return result.isConfirmed;
        }
        return true;
    };

    const handleNavigation = async (url) => {
        const confirmLeave = await handleUnsavedChanges();
        if (confirmLeave) {
            router.push(url);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isPageModified()) {
            const result = await Swal.fire({
                title: 'Aucune modification détectée',
                text: 'Aucune modification n\'a été apportée à la page. Voulez-vous quand même enregistrer ?',
                icon: 'info',
                showCancelButton: true,
                confirmButtonColor: '#aaa',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Enregistrer',
                cancelButtonText: 'Annuler'
            });

            if (!result.isConfirmed) {
                return;
            }
        }

        const formData = new FormData();
        formData.append('title', page.title);
        formData.append('price', page.price);
        formData.append('price_type', page.price_type);
        formData.append('currency', page.currency);
        formData.append('content', page.content);
        formData.append('status', page.status);

        if (page.banner) {
            formData.append('banner', page.banner);
        } else if (existingBanner) {
            formData.append('existing_banner', existingBanner); // Nouveau: Envoyer la référence de la bannière existante
        }

        const tags = page.tags.map(tag => ({ name: tag }));
        formData.append('tags', JSON.stringify(tags));

        formData.append('whatsapp_ctas', JSON.stringify(page.whatsapp_ctas));

        try {
            const response = await axiosService.put(`pages/${pageId}/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            console.log('Page mise à jour avec succès:', response.data);

            router.push('/studio/pages');
        } catch (error) {
            console.error('Erreur lors de la mise à jour de la page:', error);
            setErrorMessage('Erreur lors de la mise à jour de la page. Veuillez réessayer.');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Skeleton height={40} width={`60%`} className="mb-8" />
                    <Card className="mb-8">
                        <CardHeader>
                            <Skeleton height={30} width={`40%`} />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton height={40} />
                            <Skeleton height={40} />
                            <Skeleton height={40} />
                        </CardContent>
                    </Card>
                    <Card className="mb-8">
                        <CardHeader>
                            <Skeleton height={30} width={`40%`} />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton height={200} />
                        </CardContent>
                    </Card>
                    <Card className="mb-8">
                        <CardHeader>
                            <Skeleton height={30} width={`40%`} />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton height={40} />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8 flex items-center justify-between">
                    <button
                        onClick={() => handleNavigation('/studio/pages')}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                    >
                        <IoArrowBack size={24} />
                    </button>

                    <h1 className="flex-grow text-center text-3xl font-bold text-gray-900">Mise à jour de la page</h1>
                </div>

                <form onSubmit={handleSubmit}>
                    <Card className="mb-8">
                        <CardHeader>
                            <CardTitle>Informations de base</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="title">Titre</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    value={page.title}
                                    onChange={handleChange}
                                    placeholder="Entrez le titre de la page"
                                    required
                                />
                            </div>
                            <div>
                                <Label>Type de Prix</Label>
                                <div className="flex space-x-4">
                                    <label className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            name="price_type"
                                            value="none"
                                            checked={page.price_type === 'none'}
                                            onChange={handleChange}
                                        />
                                        <span>Sans Prix</span>
                                    </label>
                                    <label className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            name="price_type"
                                            value="from"
                                            checked={page.price_type === 'from'}
                                            onChange={handleChange}
                                        />
                                        <span>À partir de</span>
                                    </label>
                                    <label className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            name="price_type"
                                            value="fixed"
                                            checked={page.price_type === 'fixed'}
                                            onChange={handleChange}
                                        />
                                        <span>Prix Fixe</span>
                                    </label>
                                </div>
                            </div>
                            {page.price_type !== 'none' && (
                                <div>
                                    <Label htmlFor="price">Prix</Label>
                                    <Input
                                        id="price"
                                        name="price"
                                        type="number"
                                        value={page.price}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        required
                                    />
                                    <Label htmlFor="currency">Devise</Label>
                                    <Select
                                        id="currency"
                                        name="currency"
                                        value={page.currency}
                                        onValueChange={handleCurrencyChange}
                                        required
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Devise" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="EUR">EUR (Euro)</SelectItem>
                                            <SelectItem value="USD">USD (US Dollar)</SelectItem>
                                            <SelectItem value="GBP">GBP (British Pound)</SelectItem>
                                            <SelectItem value="XOF">XOF (Franc CFA)</SelectItem>
                                            <SelectItem value="JPY">JPY (Japanese Yen)</SelectItem>
                                            <SelectItem value="AUD">AUD (Australian Dollar)</SelectItem>
                                            <SelectItem value="CAD">CAD (Canadian Dollar)</SelectItem>
                                            <SelectItem value="CHF">CHF (Swiss Franc)</SelectItem>
                                            <SelectItem value="CNY">CNY (Chinese Yuan)</SelectItem>
                                            <SelectItem value="INR">INR (Indian Rupee)</SelectItem>
                                            <SelectItem value="NZD">NZD (New Zealand Dollar)</SelectItem>
                                            <SelectItem value="RUB">RUB (Russian Ruble)</SelectItem>
                                            <SelectItem value="BRL">BRL (Brazilian Real)</SelectItem>
                                            <SelectItem value="ZAR">ZAR (South African Rand)</SelectItem>
                                            <SelectItem value="KRW">KRW (South Korean Won)</SelectItem>
                                            <SelectItem value="SGD">SGD (Singapore Dollar)</SelectItem>
                                            <SelectItem value="NOK">NOK (Norwegian Krone)</SelectItem>
                                            <SelectItem value="SEK">SEK (Swedish Krona)</SelectItem>
                                            <SelectItem value="MXN">MXN (Mexican Peso)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="mb-8">
                        <CardHeader>
                            <CardTitle>Bannière</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                    <div className="space-y-1 text-center">
                                        <IoCloudUpload className="mx-auto h-12 w-12 text-gray-400" />
                                        <div className="flex text-sm text-gray-600">
                                            <label
                                                htmlFor="banner"
                                                className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                                            >
                                                <span>Télécharger un fichier</span>
                                                <Input id="banner" name="banner" type="file" className="sr-only" onChange={handleFileChange} />
                                            </label>
                                            <p className="pl-1">ou glisser-déposer</p>
                                        </div>
                                        <p className="text-xs text-gray-500">PNG, JPG, GIF jusqu'à 10MB</p>
                                    </div>
                                </div>
                                {bannerPreview && (
                                    <div className="mt-4">
                                        <img src={bannerPreview} alt="Prévisualisation de la bannière" className="w-full h-auto rounded-md" />
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {page.whatsapp_ctas.length === 0 ? (
                        <Card className="mb-8">
                            <CardHeader>
                                <CardTitle>Aucun CTA WhatsApp</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-gray-500">Aucun CTA WhatsApp disponible. Ajoutez-en un nouveau.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        page.whatsapp_ctas.map((cta, index) => (
                            <Card key={index} className="mb-8">
                                <CardHeader>
                                    <CardTitle>WhatsApp CTA {index + 1}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <Label htmlFor={`whatsapp_cta.number.${index}`}>Numéro WhatsApp</Label>
                                        <Input
                                            id={`whatsapp_cta.number.${index}`}
                                            name={`whatsapp_cta.number.${index}`}
                                            value={cta.number}
                                            onChange={(e) => handleChange(e, index)}
                                            placeholder="Ex: +33612345678"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor={`whatsapp_cta.pre_filled_text.${index}`}>Texte pré-rempli</Label>
                                        <Textarea
                                            id={`whatsapp_cta.pre_filled_text.${index}`}
                                            name={`whatsapp_cta.pre_filled_text.${index}`}
                                            value={cta.pre_filled_text}
                                            onChange={(e) => handleChange(e, index)}
                                            placeholder="Entrez le texte pré-rempli pour le message WhatsApp"
                                            rows={3}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor={`whatsapp_cta.button_label.${index}`}>Texte du bouton</Label>
                                        <Input
                                            id={`whatsapp_cta.button_label.${index}`}
                                            name={`whatsapp_cta.button_label.${index}`}
                                            value={cta.button_label}
                                            onChange={(e) => handleChange(e, index)}
                                            placeholder="Ex: Contacter sur WhatsApp"
                                            required
                                        />
                                    </div>
                                    <Button type="button" variant="outline" className="flex items-center" onClick={() => handleRemoveCTA(index)}>
                                        <IoTrashOutline className="w-5 h-5 mr-2" />
                                        Supprimer
                                    </Button>
                                </CardContent>
                            </Card>
                        ))
                    )}
                    <div className="flex justify-end mb-8">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex items-center px-4 py-2 rounded-full"
                            onClick={handleAddCTA}
                        >
                            <IoAddCircleOutline className="w-5 h-5 mr-2" />
                            Ajouter un nouveau bouton WhatsApp CTA
                        </Button>
                    </div>

                    <Card className="mb-8">
                        <CardHeader>
                            <CardTitle>Hashtags</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div>
                                <TagsInput
                                    value={page.tags}
                                    onChange={handleTagsChange}
                                    beforeAddValidate={handleTagsValidation}
                                    name="tags"
                                    placeHolder="Entrez les tags"
                                />
                                {tagsError && <p className="text-red-500 text-sm mt-2">{tagsError}</p>}
                            </div>
                        </CardContent>
                    </Card>

                    {errorMessage && (
                        <p className="text-red-500 text-sm mb-5">{errorMessage}</p>
                    )}

                    <div className="flex justify-end space-x-4">
                        <Button type="submit" className="flex items-center">
                            <IoSave className="w-5 h-5 mr-2" />
                            Enregistrer
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default withAuth(EditInfoPage);
