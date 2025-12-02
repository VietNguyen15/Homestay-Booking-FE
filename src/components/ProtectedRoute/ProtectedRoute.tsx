import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../../services/authService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'host' | 'user';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole = 'user' 
}) => {
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const user = authService.getCurrentUser();
      
      if (!user) {
        setIsAuthorized(false);
        setIsChecking(false);
        return;
      }

      // Check role
      if (requiredRole === 'admin' && !authService.hasRole('admin')) {
        setIsAuthorized(false);
      } else if (requiredRole === 'host' && !authService.hasRole('host')) {
        setIsAuthorized(false);
      } else {
        setIsAuthorized(true);
      }
      
      setIsChecking(false);
    };

    checkAuth();
  }, [requiredRole]);

  if (isChecking) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Đang kiểm tra quyền truy cập...</div>
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;