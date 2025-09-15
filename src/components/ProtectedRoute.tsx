import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import kupixawaLogo from '@/assets/kupixawa-logo.png';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="h-16 w-16 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <img src={kupixawaLogo} alt="KUPIXAWA" className="h-16 w-16 object-contain" />
          </div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};