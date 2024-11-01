"use client";
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axiosService from '@/app/services/axiosService';
import { API_URL } from '@/app/services/authService';
import 'react-quill/dist/quill.snow.css';
import { TagsInput } from 'react-tag-input-component';
import withAuth from '@/app/hoc/authRequired';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
    SelectLabel,
} from "@/components/ui/select";

// Import react-quill dynamically to prevent SSR issues
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const NewPost = () => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('');
    const [hashtags, setHashtags] = useState([]);
    const [categories, setCategories] = useState([]);
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const router = useRouter();

    useEffect(() => {
        // Fetch categories from the API
        const fetchCategories = async () => {
            try {
                const response = await axiosService.get(`${API_URL}categories/`);
                setCategories(response.data);
            } catch (error) {
                console.error('Erreur lors du chargement des catégories:', error);
            }
        };
        fetchCategories();
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImage(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMessage('');

        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('category', category);
        formData.append('hashtags', JSON.stringify(hashtags.map(tag => ({ name: tag }))));
        if (image) {
            formData.append('image', image, image.name.substring(0, 100));  // Limite la longueur du nom de fichier
        }

        console.log("FormData content:");
        for (let pair of formData.entries()) {
            console.log(pair[0]+ ': ' + pair[1]);
        }
        try {
            await axiosService.post(`${API_URL}user-posts/`, formData);
            router.push('/tools');
        } catch (error) {
            console.error('Erreur lors de la création du post:', error);
            setErrorMessage('Erreur lors de la création du post.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCategoryChange = (value) => {
        setCategory(value);
    };

    return (
        <div className="container mx-auto pt-20 pb-20 lg:w-[50%] md:w-[60%]">
            <h1 className="text-2xl font-bold mb-4">Créer un nouveau post</h1>
            {errorMessage && <p className="text-red-500">{errorMessage}</p>}
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <Label htmlFor="title">Titre</Label>
                    <Input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded"
                        required
                    />
                </div>
                <div className="mb-4">
                    <Label htmlFor="category">Catégorie</Label>
                    <Select onValueChange={handleCategoryChange}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Sélectionnez une catégorie" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {categories.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="mb-4">
                    <Label htmlFor="hashtags">Hashtags</Label>
                    <TagsInput
                        value={hashtags}
                        onChange={setHashtags}
                        name="hashtags"
                        placeHolder="Entrez les hashtags"
                    />
                </div>
                <div className="mb-4 h-80">
                    <Label htmlFor="content">Contenu</Label>
                    <ReactQuill
                        className="w-full h-[60%] bg-white rounded"
                        value={content}
                        onChange={setContent}
                        modules={quillModules}
                        formats={quillFormats}
                    />
                </div>
                <div className="mb-4">
                    <Label htmlFor="image">Image</Label>
                    <Input id="image" type="file" onChange={handleImageChange} />
                    {preview && <img src={preview} alt="Preview" className="mt-2 h-40 w-auto rounded" />}
                </div>
                <Button
                    type="submit"
                    disabled={isLoading}>
                    {isLoading ? 'Création...' : 'Créer'}
                </Button>
            </form>
        </div>
    );
};

const quillModules = {
    toolbar: [
        [{ 'header': '1' }, { 'header': '2' }, { 'font': [] }],
        [{ size: [] }],
        ['bold', 'italic', 'underline', 'strike', 'blockquote'],
        [{ 'list': 'ordered' }, { 'list': 'bullet' },
        { 'indent': '-1' }, { 'indent': '+1' }],
        ['link', 'image', 'video'],
        ['clean']
    ],
}

const quillFormats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'blockquote', 'list', 'bullet', 'indent',
    'link', 'image', 'video'
]

export default withAuth(NewPost);
