"use client";
import { useRouter } from 'next/navigation';
import { IoCreateOutline, IoCreateSharp, IoChatboxOutline, IoChatboxSharp, IoLogoWhatsapp, IoBusinessOutline, IoBusinessSharp, IoHeartOutline, IoHeartSharp, IoLogOutOutline, IoLogInOutline } from 'react-icons/io5';
import CircularProgress from "@mui/material/CircularProgress";
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import FooterMenu from '../components/FooterMenu';
import { useAuth } from '../context/AuthContext'; // Assurez-vous que le chemin est correct
import { Button } from "@/components/ui/button";

const useMediaQuery = (query) => {
    const [matches, setMatches] = useState(false);
    const [isMediaLoaded, setIsMediaLoaded] = useState(false);

    useEffect(() => {
        const media = window.matchMedia(query);
        setMatches(media.matches);
        setIsMediaLoaded(true);

        const listener = () => {
            setMatches(media.matches);
        };
        media.addListener(listener);
        return () => media.removeListener(listener);
    }, [query]);

    return { matches, isMediaLoaded };
};

const Tools = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { matches: isDesktop, isMediaLoaded } = useMediaQuery("(min-width: 768px)");
    const { isAuthenticated, logout, setRedirectAfterLogin } = useAuth(); // Utilisez le contexte d'authentification

    const iconStyle = "w-7 h-7 mb-1";
    const icons = {
        create: pathname.includes("/tools/post/new") ? <IoCreateSharp className={iconStyle} /> : <IoCreateOutline className={iconStyle} />,
        manage: pathname.includes("/tools/post") ? <IoChatboxSharp className={iconStyle} /> : <IoChatboxOutline className={iconStyle} />,
        whatsapp: <IoLogoWhatsapp className={iconStyle} />,
        service: pathname.includes("/tools/services") ? <IoBusinessSharp className={iconStyle} /> : <IoBusinessOutline className={iconStyle} />,
        favorites: pathname.includes("/tools/favorites") ? <IoHeartSharp className={iconStyle} /> : <IoHeartOutline className={iconStyle} />,
    };

    const handleCreatePublicationClick = () => {
        router.push("/tools/post/new");
    };

    const handleManagePublicationsClick = () => {
        router.push("/tools/post");
    };

    const handleWhatsAppSubscribeClick = () => {
        const phoneNumber = '+22655560750'; // Remplacez par le numéro de téléphone souhaité
        const message = 'Je souhaite m\'abonner aux notifications WhatsApp.';
        const url = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    const handleServiceClick = () => {
        router.push("/tools/services");
    };

    const handleFavoritesClick = () => {
        router.push("/tools/favorites");
    };

    const handleLogoutClick = () => {
        logout();
    };

    const handleLoginClick = () => {
        setRedirectAfterLogin(pathname);
        router.push("/auth/connexion"); // Rediriger vers la page de connexion
    };

    const tools = [
        {
            title: 'Faire une publication',
            description: 'Créer et publier un nouvel article sur la plateforme.',
            icon: icons.create,
            action: handleCreatePublicationClick,
        },
        {
            title: 'Gérer ses publications',
            description: 'Gérer et modifier vos publications.',
            icon: icons.manage,
            action: handleManagePublicationsClick,
        },
        {
            title: 'Services',
            description: 'Découvrez nos services immobiliers : estimation, mise en location, gestion locative, vente, achat, et plus encore.',
            icon: icons.service,
            action: handleServiceClick,
        },
        {
            title: 'S’abonner par WhatsApp',
            description: 'Recevoir les nouvelles publications et opportunités par WhatsApp.',
            icon: icons.whatsapp,
            action: handleWhatsAppSubscribeClick,
        },
        {
            title: 'Voir les articles favoris',
            description: 'Voir les articles que vous avez ajoutés en favoris.',
            icon: icons.favorites,
            action: handleFavoritesClick,
        },
    ];

    if (!isMediaLoaded) return null;

    return (
        <div>
            <header className="fixed top-0 left-0 right-0 bg-white shadow p-4 flex justify-between items-center z-10">
                <h1 className="text-2xl font-bold">Outils</h1>
                {isAuthenticated !== null && (
                    isAuthenticated ? (
                        <Button onClick={handleLogoutClick} className="flex items-center">
                            <IoLogOutOutline className="w-6 h-6" />
                            <span className="ml-2">Déconnexion</span>
                        </Button>
                    ) : (
                        <Button onClick={handleLoginClick} className="flex items-center">
                            <IoLogInOutline className="w-6 h-6" />
                            <span className="ml-2">Connexion</span>
                        </Button>
                    )
                )}
            </header>
            <FooterMenu />
            
            <div className="container mx-auto pt-24 pb-20 px-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {tools.map((tool, index) => (
                        <div key={index} className="bg-white p-4 border border-gray-200 rounded-lg shadow hover:shadow-md transition-shadow duration-200">
                            <button className="button-border w-full text-left" onClick={tool.action}>
                                <div className="flex items-center mb-4">
                                    {tool.icon}
                                    <h2 className="text-xl font-bold ml-2">{tool.title}</h2>
                                </div>
                                <p className="text-gray-700">{tool.description}</p>
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Tools;
