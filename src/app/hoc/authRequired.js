import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation'; // Utiliser les hooks de 'next/navigation'
import { useAuth } from '../context/AuthContext';
import CircularProgress from '@mui/material/CircularProgress';

const withAuth = (WrappedComponent) => {
  function WithAuth(props) {
    const { isAuthenticated, setRedirectAfterLogin } = useAuth();
    const router = useRouter();
    const pathname = usePathname(); // Utiliser usePathname pour obtenir l'URL actuelle

    useEffect(() => {
      console.log(isAuthenticated);
      if (isAuthenticated === false) {
        setRedirectAfterLogin(pathname);
        router.push('/login');
      }
    }, [isAuthenticated, pathname, router]);

    if (isAuthenticated === null) {
      return (
        <div className="flex items-center justify-center w-full min-h-screen bg-gradient-to-br from-violet-600 to-violet-500">
          <CircularProgress />
        </div>
      );
    }

    return isAuthenticated ? <WrappedComponent {...props} /> : null;
  };

  WithAuth.displayName = `WithAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

  return WithAuth;
};

export default withAuth;
