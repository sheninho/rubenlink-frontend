import { useRouter } from 'next/router';
import { useUniqueCode } from '../hooks/usePremiumStatus';

export const ProtectedRoute = ({ children }) => {
    const router = useRouter();
    const { uniqueCode, isLoading } = useUniqueCode();

    useEffect(() => {
        if (!isLoading && !uniqueCode) {
            router.push('/');
        }
    }, [uniqueCode, isLoading, router]);

    if (isLoading) {
        return <div>Chargement...</div>;
    }

    if (!uniqueCode) {
        return null;
    }

    return children;
};