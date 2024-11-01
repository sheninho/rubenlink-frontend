"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { IoArrowBack, IoSave, IoCloudUpload, IoClose, IoArrowUp, IoArrowDown } from 'react-icons/io5';
import { Share2, Heart, MessageCircle, ArrowLeft, X, Send } from 'lucide-react';
import { FaStar, FaChevronLeft } from 'react-icons/fa';
import { TagsInput } from 'react-tag-input-component';
import Swal from 'sweetalert2';
import { useUniqueCode } from '@/app/hooks/usePremiumStatus';
import axios from 'axios';
import { API_URL } from '@/app/services/authService';

const CreateShowcase = () => {
    const { uniqueCode } = useUniqueCode();
    const router = useRouter();
    const [showcase, setShowcase] = useState({
        title: '',
        price: '',
        price_type: 'none',
        currency: 'EUR',
        images: [],
        tags: [],
        content: '',
        status: 'offline',
        whatsapp_ctas: {
            number: '',
            pre_filled_text: '',
            button_label: ''
        }
    });
    const [errorMessage, setErrorMessage] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [imageErrors, setImageErrors] = useState([]);
    const [tagsError, setTagsError] = useState('');

    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
    const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif'];
    const MAX_IMAGES = 100;

    const validateFields = () => {
        const errors = {};
        if (!showcase.title) errors.title = 'Le titre est obligatoire.';
        if (showcase.price_type !== 'none' && !showcase.price) errors.price = 'Le prix est obligatoire.';
        if (showcase.price_type !== 'none' && !showcase.currency) errors.currency = 'La devise est obligatoire.';
        return errors;
    };

    const isShowcaseEmpty = () => {
        return !showcase.title &&
            !showcase.price &&
            showcase.images.length === 0 &&
            showcase.tags.length === 0 &&
            !showcase.content &&
            !showcase.whatsapp_ctas.number &&
            !showcase.whatsapp_ctas.pre_filled_text &&
            !showcase.whatsapp_ctas.button_label;
    };

    const handleUnsavedChanges = async () => {
        if (isShowcaseEmpty()) {
            return true;
        }
        const result = await Swal.fire({
            title: 'Vous avez des modifications non sauvegardées',
            text: 'Voulez-vous vraiment quitter cette page ?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Quitter',
            cancelButtonText: 'Annuler'
        });

        return result.isConfirmed;
    };

    const handleNavigation = async (url) => {
        const confirmLeave = await handleUnsavedChanges();
        if (confirmLeave) {
            router.push(url);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setShowcase(prev => ({ ...prev, [name]: value }));
    };

    const handleWhatsAppCTAChange = (e) => {
        const { name, value } = e.target;
        setShowcase(prev => ({
            ...prev,
            whatsapp_ctas: {
                ...prev.whatsapp_ctas,
                [name]: value
            }
        }));
    };

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        const validFiles = [];
        const newErrors = [];

        files.forEach(file => {
            if (!ALLOWED_FILE_TYPES.includes(file.type)) {
                newErrors.push(`${file.name}: Type de fichier non valide. Seuls JPG, PNG et GIF sont autorisés.`);
            } else if (file.size > MAX_FILE_SIZE) {
                newErrors.push(`${file.name}: Taille de fichier trop grande. Maximum 10 MB autorisé.`);
            } else if (showcase.images.length + validFiles.length >= MAX_IMAGES) {
                newErrors.push(`${file.name}: Nombre maximum d'images atteint (${MAX_IMAGES}).`);
            } else {
                validFiles.push({ file, isBanner: showcase.images.length === 0 && validFiles.length === 0 });
            }
        });

        setImageErrors(newErrors);

        if (validFiles.length > 0) {
            setShowcase(prev => ({
                ...prev,
                images: [...prev.images, ...validFiles]
            }));
        }
    };

    const removeImage = (index) => {
        setShowcase(prev => {
            const newImages = prev.images.filter((_, i) => i !== index);
            if (index === 0 && newImages.length > 0) {
                newImages[0].isBanner = true;
            }
            return { ...prev, images: newImages };
        });
    };

    const moveImage = (index, direction) => {
        const newImages = [...showcase.images];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
        if (index === 0 || newIndex === 0) {
            newImages[0].isBanner = true;
            newImages[index === 0 ? newIndex : index].isBanner = false;
        }
        setShowcase(prev => ({ ...prev, images: newImages }));
    };

    const handleTagsChange = (tags) => {
        setTagsError(null);
        const lowerCaseTags = tags.map(tag => tag.toLowerCase());
        setShowcase(prev => ({ ...prev, tags: lowerCaseTags }));
    };

    const handleTagsValidation = (tag, existingTags) => {
        if (existingTags.length >= 10) {
            setTagsError('Vous ne pouvez ajouter que jusqu\'à 10 tags.');
            return false;
        }
        if (!/^[a-z0-9]+$/.test(tag.toLowerCase())) {
            setTagsError('Les tags ne peuvent contenir que des lettres et des chiffres.');
            return false;
        }
        return true;
    };

    const handleCurrencyChange = (value) => {
        setShowcase(prev => ({ ...prev, currency: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errors = validateFields();
        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            setErrorMessage('Veuillez corriger les erreurs avant de soumettre.');
            return;
        }
        const formData = new FormData();
        formData.append('title', showcase.title);
        formData.append('price', showcase.price);
        formData.append('price_type', showcase.price_type);
        formData.append('currency', showcase.currency);
        formData.append('content', showcase.content);
        formData.append('status', showcase.status);
        formData.append('unique_code', uniqueCode);

        showcase.images.forEach((imageObj, index) => {
            formData.append(`images`, imageObj.file);
        });
        formData.append('banner_image_index', showcase.images.findIndex(img => img.isBanner));

        const tags = showcase.tags.map(tag => ({ name: tag }));
        formData.append('tags', JSON.stringify(tags));

        formData.append('whatsapp_ctas', JSON.stringify([showcase.whatsapp_ctas]));

        try {
            const response = await axios.post(`${API_URL}studio/create-showcases/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            console.log('Showcase créé avec succès:', response.data);
            router.push('/studio');
        } catch (error) {
            console.error('Erreur lors de la création du showcase:', error);
            setErrorMessage('Erreur lors de la création du showcase. Veuillez réessayer.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Button
                            onClick={() => router.back()}
                            variant="ghost"
                            className="group relative flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-all duration-200 ease-in-out"
                        >
                            <FaChevronLeft
                                className="mr-2 h-4 w-4 transform group-hover:-translate-x-1 transition-transform duration-200"
                            />
                            <span className="relative">
                                Retour
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gray-900 group-hover:w-full transition-all duration-200"></span>
                            </span>
                        </Button>
                    </div>
                </div>
            </header>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-32">

                <form onSubmit={handleSubmit}>
                    {/* Informations de base */}
                    <Card className="bg-white mb-8">
                        <CardHeader>
                            <CardTitle>Informations de base</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Titre */}
                            <div>
                                <Label htmlFor="title">Titre</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    value={showcase.title}
                                    onChange={handleChange}
                                    placeholder="Entrez le titre du showcase"
                                    required
                                />
                                {fieldErrors.title && <p className="text-red-500 text-sm">{fieldErrors.title}</p>}
                            </div>
                            {/* Type de Prix */}
                            <div>
                                <Label>Type de Prix</Label>
                                <div className="flex space-x-4">
                                    <label className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            name="price_type"
                                            value="none"
                                            checked={showcase.price_type === 'none'}
                                            onChange={handleChange}
                                        />
                                        <span>Sans Prix</span>
                                    </label>
                                    <label className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            name="price_type"
                                            value="from"
                                            checked={showcase.price_type === 'from'}
                                            onChange={handleChange}
                                        />
                                        <span>À partir de</span>
                                    </label>
                                    <label className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            name="price_type"
                                            value="fixed"
                                            checked={showcase.price_type === 'fixed'}
                                            onChange={handleChange}
                                        />
                                        <span>Prix Fixe</span>
                                    </label>
                                </div>
                            </div>
                            {/* Prix et Devise */}
                            {showcase.price_type !== 'none' && (
                                <div>
                                    <Label htmlFor="price">Prix</Label>
                                    <Input
                                        id="price"
                                        name="price"
                                        type="number"
                                        value={showcase.price}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        required
                                    />
                                    {fieldErrors.price && <p className="text-red-500 text-sm">{fieldErrors.price}</p>}
                                    <Label htmlFor="currency">Devise</Label>
                                    <Select
                                        id="currency"
                                        name="currency"
                                        value={showcase.currency}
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
                                            {/* Ajoutez d'autres devises ici */}
                                        </SelectContent>
                                    </Select>
                                    {fieldErrors.currency && <p className="text-red-500 text-sm">{fieldErrors.currency}</p>}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Images */}
                    <Card className="bg-white mb-8">
                        <CardHeader>
                            <CardTitle>Images</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    <IoCloudUpload className="mx-auto h-12 w-12 text-gray-400" />
                                    <div className="flex text-sm text-gray-600">
                                        <label
                                            htmlFor="images"
                                            className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                                        >
                                            <span>Télécharger des fichiers</span>
                                            <Input
                                                id="images"
                                                name="images"
                                                type="file"
                                                multiple
                                                className="sr-only"
                                                onChange={handleImageUpload}
                                                accept={ALLOWED_FILE_TYPES.join(',')}
                                            />
                                        </label>
                                        <p className="pl-1">ou glisser-déposer</p>
                                    </div>
                                    <p className="text-xs text-gray-500">PNG, JPG, GIF jusqu'à 10MB (max {MAX_IMAGES} images)</p>
                                </div>
                            </div>

                            {imageErrors.length > 0 && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                    <strong className="font-bold">Erreurs d'upload :</strong>
                                    <ul className="mt-2 list-disc list-inside">
                                        {imageErrors.map((error, index) => (
                                            <li key={index}>{error}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
                                {showcase.images.map((imageObj, index) => (
                                    <div key={index} className="relative">
                                        <img src={URL.createObjectURL(imageObj.file)} alt={`Image ${index + 1}`} className="w-full h-32 object-cover rounded-md" />
                                        <div className="absolute top-0 right-0 p-1">
                                            <Button type="button" onClick={() => removeImage(index)} variant="destructive" size="sm">
                                                <IoClose />
                                            </Button>
                                        </div>
                                        <div className="absolute bottom-0 left-0 right-0 flex justify-between p-1">
                                            <Button type="button" onClick={() => moveImage(index, 'up')} disabled={index === 0} size="sm">
                                                <IoArrowUp />
                                            </Button>
                                            <Button type="button" onClick={() => moveImage(index, 'down')} disabled={index === showcase.images.length - 1} size="sm">
                                                <IoArrowDown />
                                            </Button>
                                        </div>
                                        {imageObj.isBanner && (
                                            <div className="absolute top-0 left-0 p-1">
                                                <FaStar className="text-yellow-500" title="Image bannière" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* CTA WhatsApp */}
                    <Card className="bg-white mb-8">
                        <CardHeader>
                            <CardTitle>WhatsApp CTA</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="number">Numéro WhatsApp</Label>
                                <Input
                                    id="number"
                                    name="number"
                                    value={showcase.whatsapp_ctas.number}
                                    onChange={handleWhatsAppCTAChange}
                                    placeholder="Ex: +33612345678"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="pre_filled_text">Texte pré-rempli</Label>
                                <Textarea
                                    id="pre_filled_text"
                                    name="pre_filled_text"
                                    value={showcase.whatsapp_ctas.pre_filled_text}
                                    onChange={handleWhatsAppCTAChange}
                                    placeholder="Entrez le texte pré-rempli pour le message WhatsApp"
                                    rows={3}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="button_label">Texte du bouton</Label>
                                <Input
                                    id="button_label"
                                    name="button_label"
                                    value={showcase.whatsapp_ctas.button_label}
                                    onChange={handleWhatsAppCTAChange}
                                    placeholder="Ex: Contacter sur WhatsApp"
                                    required
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Contenu */}
                    <Card className="bg-white mb-8">
                        <CardHeader>
                            <CardTitle>Contenu</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                id="content"
                                name="content"
                                value={showcase.content}
                                onChange={handleChange}
                                placeholder="Entrez le contenu de votre showcase"
                                rows={6}
                            />
                        </CardContent>
                    </Card>

                    {/* Hashtags */}
                    <Card className="bg-white mb-8">
                        <CardHeader>
                            <CardTitle>Hashtags</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div>
                                <TagsInput
                                    value={showcase.tags}
                                    onChange={handleTagsChange}
                                    beforeAddValidate={(tag, existingTags) => handleTagsValidation(tag, existingTags)}
                                    name="tags"
                                    placeHolder="Entrez les tags"
                                />
                                {tagsError && <p className="text-red-500 text-sm mt-2">{tagsError}</p>}
                            </div>
                        </CardContent>
                    </Card>


                    {/* Bouton de soumission amélioré */}
                    <div className="fixed bottom-0 left-0 right-0 bg-white bg-opacity-90 backdrop-filter backdrop-blur-md border-t border-gray-200 p-4">
                    {/* Message d'erreur */}
                    {errorMessage && (
                        <div className="max-w-4xl mx-auto p-4">
                            <p className="text-red-600 text-sm">
                                {errorMessage}
                            </p>
                        </div>
                    )}
                        <div className="max-w-4xl mx-auto flex justify-end">
                            <Button
                                type="submit"
                                className="flex items-center bg-indigo-600 text-white font-semibold px-6 py-3 rounded-md shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
                            >
                                <IoSave className="w-5 h-5 mr-2" />
                                Enregistrer
                            </Button>
                        </div>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default CreateShowcase;