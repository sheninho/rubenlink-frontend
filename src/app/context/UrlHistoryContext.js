"use client";
import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const UrlHistoryContext = createContext();

export const UrlHistoryProvider = ({ children }) => {
    const [currentUrl, setCurrentUrl] = useState(null);
    const [previousUrl, setPreviousUrl] = useState(null);
    const pathname = usePathname();

    useEffect(() => {
        const storedPreviousUrl = localStorage.getItem('previousUrl');
        const storedCurrentUrl = localStorage.getItem('currentUrl');

        if (storedCurrentUrl !== pathname) {
            setPreviousUrl(storedCurrentUrl || null);
            setCurrentUrl(pathname);

            localStorage.setItem('previousUrl', storedCurrentUrl || '');
            localStorage.setItem('currentUrl', pathname);
        } else {
            setCurrentUrl(storedCurrentUrl || null);
            setPreviousUrl(storedPreviousUrl || null);
        }
    }, [pathname]);

    return (
        <UrlHistoryContext.Provider value={{ currentUrl, previousUrl }}>
            {children}
        </UrlHistoryContext.Provider>
    );
};

export const useUrlHistory = () => useContext(UrlHistoryContext);
