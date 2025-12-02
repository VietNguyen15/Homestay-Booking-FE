import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaSearch, FaUser, FaBars, FaTimes, FaUserCog, FaHome } from 'react-icons/fa';
import { apiService } from '../../services/api';
import './Header.css';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Check auth trạng thái mỗi khi route thay đổi (sau login/logout + navigate)
  // Và đồng bộ cross-tab qua storage event
  useEffect(() => {
    const checkAuth = () => {
      const userData = localStorage.getItem('user');
      if (apiService.isAuthenticated() && userData) {
        setUser(JSON.parse(userData));
      } else {
        setUser(null);
      }
    };

    checkAuth();
  }, [location]);

  // Đồng bộ khi login/logout ở tab khác
  useEffect(() => {
    const handleStorageChange = () => {
      const userData = localStorage.getItem('user');
      if (apiService.isAuthenticated() && userData) {
        setUser(JSON.parse(userData));
      } else {
        setUser(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/homestays?location=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleLogout = () => {
    apiService.removeToken();
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
    setIsMenuOpen(false);
  };

  const handleFavoritesClick = () => {
    if (!user) {
      localStorage.setItem('intendedPath', window.location.pathname);
      navigate('/login');
    } else {
      navigate('/profile?tab=favorites');
    }
    setIsMenuOpen(false);
  };

  const handleProfileClick = () => {
    if (!user) {
      localStorage.setItem('intendedPath', window.location.pathname);
      navigate('/login');
    } else {
      navigate('/profile');
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo" onClick={() => setIsMenuOpen(false)}>
            <span className="logo-icon">🏠</span>
            HomestayBooking
          </Link>

          {/* Search Bar - Desktop */}
          <div className="search-bar-desktop">
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Tìm kiếm homestay..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="search-input"
                />
                <button type="submit" className="search-btn">
                  <FaSearch />
                </button>
              </div>
            </form>
          </div>

          {/* Navigation */}
          <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
            <Link to="/homestays" className="nav-link" onClick={() => setIsMenuOpen(false)}>
              Khám phá
            </Link>

            <button
              className="nav-link"
              onClick={handleFavoritesClick}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, font: 'inherit' }}
            >
              Yêu thích
            </button>

            {user ? (
              <>
                {/* Dashboard theo role */}
                {user.role === 'admin' && (
                  <Link to="/admin" className="nav-link" onClick={() => setIsMenuOpen(false)}>
                    <FaUserCog style={{ marginRight: '6px' }} />
                    Admin Dashboard
                  </Link>
                )}
                {user.role === 'host' && (
                  <Link to="/host" className="nav-link" onClick={() => setIsMenuOpen(false)}>
                    <FaHome style={{ marginRight: '6px' }} />
                    Host Dashboard
                  </Link>
                )}

                {/* Profile */}
                <button
                  className="nav-link"
                  onClick={handleProfileClick}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, font: 'inherit' }}
                >
                  <FaUser className="user-icon" style={{ marginRight: '6px' }} />
                  {user.full_name || 'Tài khoản'}
                </button>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="nav-link btn btn-secondary"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link" onClick={() => setIsMenuOpen(false)}>
                  <FaUser className="user-icon" style={{ marginRight: '6px' }} />
                  Đăng nhập
                </Link>
                <Link to="/register" className="nav-link btn btn-primary" onClick={() => setIsMenuOpen(false)}>
                  Đăng ký
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="mobile-menu-btn"
            onClick={() => setIsMenuOpen(prev => !prev)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Search Bar - Mobile (hiển thị khi menu mở hoặc luôn hiển thị tùy design) */}
        <div className="search-bar-mobile">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-group">
              <input
                type="text"
                placeholder="Tìm kiếm homestay..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="search-input"
              />
              <button type="submit" className="search-btn">
                <FaSearch />
              </button>
            </div>
          </form>
        </div>
      </div>
    </header>
  );
};

export default Header;