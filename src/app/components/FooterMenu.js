import { IoHomeOutline, IoHomeSharp, IoColorPaletteOutline, IoColorPaletteSharp, IoSearchOutline, IoSearchSharp } from 'react-icons/io5';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from "react";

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

const FooterMenu = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    const { matches: isDesktop, isMediaLoaded } = useMediaQuery("(min-width: 768px)");

    const iconStyle = "w-7 h-7 mb-1";
    const activeIconColor = "text-blue-500";
    const inactiveIconColor = "text-gray-500";

    const icons = {
        home: pathname === "/" 
            ? <IoHomeSharp className={`${iconStyle}`} /> 
            : <IoHomeOutline className={`${iconStyle} ${inactiveIconColor}`} />,
        studio: pathname.includes("/studio") 
            ? <IoColorPaletteSharp className={`${iconStyle} ${activeIconColor}`} /> 
            : <IoColorPaletteOutline className={`${iconStyle} ${inactiveIconColor}`} />,
        search: pathname.includes("/search") 
            ? <IoSearchSharp className={`${iconStyle} ${activeIconColor}`} /> 
            : <IoSearchOutline className={`${iconStyle} ${inactiveIconColor}`} />,
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isDropdownOpen && !event.target.closest("#dropdownMenu")) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, [isDropdownOpen]);

    const handleHomeClick = () => { router.push("/"); };
    const handleStudioClick = () => { router.push("/studio"); };
    const handleSearchClick = () => { router.push("/search"); };

    const menuItems = [
        { title: 'Accueil', icon: icons.home, action: handleHomeClick },
        { title: 'Studio', icon: icons.studio, action: handleStudioClick },
        { title: 'Search', icon: icons.search, action: handleSearchClick },
    ];

    if (!isMediaLoaded) return null;

    return (
        <div>
            {isDesktop ? (
                <div className="fixed bottom-5 left-0 right-0 z-50 mx-auto w-1/4 h-16 bg-white bg-opacity-90 border-t border-gray-200 rounded-full shadow-2xl">
                    <div className="grid h-full grid-cols-3 font-medium">
                        {menuItems.map((item, index) => (
                            <button key={index} type="button" className="inline-flex flex-col items-center justify-center px-5 hover:bg-gray-50 dark:hover:bg-gray-800 group rounded-full" onClick={item.action}>
                                <span className="w-7 h-7 mb-1">{item.icon}</span>
                                <span className="text-xs whitespace-nowrap">{item.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-white border-t border-gray-200 dark:bg-gray-700 dark:border-gray-600">
                    <div className="grid h-full grid-cols-3 mx-auto font-medium">
                        {menuItems.map((item, index) => (
                            <button key={index} type="button" className=" bg-transparent inline-flex flex-col items-center justify-center px-5 hover:bg-gray-50 dark:hover:bg-gray-800 group" onClick={item.action}>
                                <span className="w-7 h-7 mb-1">{item.icon}</span>
                                <span className="text-xs whitespace-nowrap">{item.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FooterMenu;
