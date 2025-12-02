import { apiService } from './api';

class AuthService {
  // Kiểm tra và redirect dựa trên role
  async checkAuthAndRedirect(navigate: Function) {
    if (!apiService.isAuthenticated()) {
      navigate('/login');
      return;
    }

    try {
      const response = await apiService.getCurrentUser();
      if (response.success) {
        const user = response.data.user;
        localStorage.setItem('user', JSON.stringify(user));
        
        // Redirect based on role
        this.redirectBasedOnRole(user.role, navigate);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      this.logout(navigate);
    }
  }

  // Redirect dựa trên role
  redirectBasedOnRole(role: string, navigate: Function) {
  const currentPath = window.location.pathname;

  // Các trang public (login, register, forgot-password, ...) 
  // → sau khi login thành công phải luôn rời khỏi đây, đi tới dashboard tương ứng
  const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password'];

  if (publicPaths.some(path => currentPath.startsWith(path))) {
    // Luôn redirect khỏi các trang public sau login
    switch (role) {
      case 'admin':
        navigate('/admin', { replace: true });
        return;
      case 'host':
        navigate('/host', { replace: true });
        return;
      case 'user':
      default:
        navigate('/', { replace: true });
        return;
    }
  }

  // Trường hợp không phải trang public → chỉ redirect khi đang ở khu vực sai role
  // (admin/host phải ở đúng prefix, user không được vào admin/host)
  if (
    (role === 'admin' && !currentPath.startsWith('/admin')) ||
    (role === 'host' && !currentPath.startsWith('/host')) ||
    (role === 'user' && (currentPath.startsWith('/admin') || currentPath.startsWith('/host')))
  ) {
    switch (role) {
      case 'admin':
        navigate('/admin', { replace: true });
        break;
      case 'host':
        navigate('/host', { replace: true });
        break;
      case 'user':
      default:
        navigate('/', { replace: true });
        break;
    }
  }
}

  // Login với redirect
  async login(credentials: { email: string; password: string }, navigate: Function) {
    try {
      const response = await apiService.login(credentials);
      if (response.success) {
        apiService.setToken(response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Redirect based on role
        this.redirectBasedOnRole(response.data.user.role, navigate);
        
        return { success: true };
      }
    } catch (error: any) {
      return { 
        success: false, 
        message: error.message || 'Đăng nhập thất bại' 
      };
    }
  }

  // Logout
  logout(navigate: Function) {
    apiService.removeToken();
    localStorage.removeItem('user');
    navigate('/login');
  }

  // Get current user
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // Check if user has required role
  hasRole(requiredRole: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // Admin có quyền truy cập mọi thứ
    if (user.role === 'admin') return true;

    // Check specific role
    return user.role === requiredRole;
  }
}

export const authService = new AuthService();