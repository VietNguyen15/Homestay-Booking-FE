
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaHome, 
  FaCalendarCheck, 
  FaChartBar, 
  FaCreditCard, 
  FaSignOutAlt 
} from 'react-icons/fa';
import { authService } from '../../services/authService';
import './HostSidebar.css';

const HostSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout(navigate);
  };

  return (
    <div className="host-sidebar">
      <div className="sidebar-header">
        <h2>Host Dashboard</h2>
        <span>Quản lý homestay của bạn</span>
      </div>

      <nav className="sidebar-nav">
        <Link 
          to="/host/dashboard" 
          className={`sidebar-item ${location.pathname === '/host/dashboard' ? 'active' : ''}`}
        >
          <FaChartBar />
          <span>Tổng quan</span>
        </Link>
        
        <Link 
          to="/host/homestays" 
          className={`sidebar-item ${location.pathname === '/host/homestays' ? 'active' : ''}`}
        >
          <FaHome />
          <span>Homestays</span>
        </Link>
        
        <Link 
          to="/host/bookings" 
          className={`sidebar-item ${location.pathname === '/host/bookings' ? 'active' : ''}`}
        >
          <FaCalendarCheck />
          <span>Bookings</span>
        </Link>
        
        <Link 
          to="/host/payment-methods" 
          className={`sidebar-item ${location.pathname === '/host/payment-methods' ? 'active' : ''}`}
        >
          <FaCreditCard />
          <span>Phương thức thanh toán</span>
        </Link>

        <button 
          className="sidebar-item logout"
          onClick={handleLogout}
        >
          <FaSignOutAlt />
          <span>Đăng xuất</span>
        </button>
      </nav>
    </div>
  );
};

export default HostSidebar;