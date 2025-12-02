import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaUsers, 
  FaHome, 
  FaCalendarCheck, 
  FaDollarSign, 
  FaChartBar,
  FaUserCog,
  FaBuilding,
  FaSignOutAlt
} from 'react-icons/fa';
import { apiService } from '../../services/api';
import './AdminDashboard.css';

interface Stats {
  totalUsers: number;
  totalHomestays: number;
  totalBookings: number;
  totalRevenue: number;
}

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdminAccess = () => {
      if (!apiService.isAuthenticated()) {
        navigate('/login');
        return;
      }

      if (!apiService.isAdmin()) {
        alert('Bạn không có quyền truy cập trang admin');
        navigate('/');
        return;
      }
    };

    checkAdminAccess();
    loadStats();
  }, [navigate]);

  const loadStats = async () => {
    try {
      const response = await apiService.getAdminStats();
      if (response.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Load stats failed:', error);
      alert('Lỗi khi tải thống kê');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    apiService.removeToken();
    localStorage.removeItem('user');
    navigate('/');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab stats={stats} loading={loading} />;
      case 'users':
        return <UsersTab />;
      case 'homestays':
        return <HomestaysTab />;
      default:
        return <DashboardTab stats={stats} loading={loading} />;
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard loading">
        <div className="loading-spinner">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="sidebar-header">
          <h2>Admin Dashboard</h2>
          <span>Quản lý hệ thống</span>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <FaChartBar />
            <span>Tổng quan</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <FaUsers />
            <span>Quản lý Users</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'homestays' ? 'active' : ''}`}
            onClick={() => setActiveTab('homestays')}
          >
            <FaBuilding />
            <span>Quản lý Homestays</span>
          </button>

          <button 
            className="nav-item logout"
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            <span>Đăng xuất</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="admin-main">
        <header className="admin-header">
          <h1>
            {activeTab === 'dashboard' && 'Tổng quan hệ thống'}
            {activeTab === 'users' && 'Quản lý Người dùng'}
            {activeTab === 'homestays' && 'Quản lý Homestays'}
          </h1>
          <div className="user-info">
            <span>Xin chào, Admin!</span>
          </div>
        </header>

        <div className="admin-content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

// Dashboard Tab Component
const DashboardTab: React.FC<{ stats: Stats | null; loading: boolean }> = ({ stats, loading }) => {
  if (loading || !stats) {
    return <div className="loading">Đang tải thống kê...</div>;
  }

  return (
    <div className="dashboard-tab">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon users">
            <FaUsers />
          </div>
          <div className="stat-info">
            <h3>{stats.totalUsers}</h3>
            <p>Tổng Users</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon homestays">
            <FaHome />
          </div>
          <div className="stat-info">
            <h3>{stats.totalHomestays}</h3>
            <p>Tổng Homestays</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon bookings">
            <FaCalendarCheck />
          </div>
          <div className="stat-info">
            <h3>{stats.totalBookings}</h3>
            <p>Tổng Bookings</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon revenue">
            <FaDollarSign />
          </div>
          <div className="stat-info">
            <h3>{stats.totalRevenue.toLocaleString()} VND</h3>
            <p>Tổng Doanh thu</p>
          </div>
        </div>
      </div>

      {/* Có thể thêm charts và các thành phần khác ở đây */}
      <div className="dashboard-charts">
        <div className="chart-placeholder">
          <h3>Biểu đồ thống kê</h3>
          <p>Chức năng biểu đồ sẽ được triển khai sau</p>
        </div>
      </div>
    </div>
  );
};

// Users Tab Component
const UsersTab: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await apiService.getAdminUsers();
      if (response.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error('Load users failed:', error);
      alert('Lỗi khi tải danh sách users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: number, currentStatus: boolean) => {
    try {
      const response = await apiService.updateUserStatus(userId, !currentStatus);
      if (response.success) {
        alert(response.message);
        loadUsers(); // Reload users
      }
    } catch (error: any) {
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  if (loading) {
    return <div className="loading">Đang tải danh sách users...</div>;
  }

  return (
    <div className="users-tab">
      <div className="tab-header">
        <h2>Quản lý Người dùng</h2>
        <span>Tổng số: {users.length} users</span>
      </div>

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên</th>
              <th>Email</th>
              <th>Vai trò</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.full_name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role === 'admin' ? 'Quản trị' : 
                     user.role === 'host' ? 'Chủ nhà' : 'Người dùng'}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
                    {user.is_active ? 'Đang hoạt động' : 'Đã khóa'}
                  </span>
                </td>
                <td>{new Date(user.created_at).toLocaleDateString('vi-VN')}</td>
                <td>
                  <button 
                    className={`btn btn-sm ${user.is_active ? 'btn-warning' : 'btn-success'}`}
                    onClick={() => handleToggleUserStatus(user.id, user.is_active)}
                  >
                    {user.is_active ? 'Khóa' : 'Kích hoạt'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Homestays Tab Component
const HomestaysTab: React.FC = () => {
  const [homestays, setHomestays] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadHomestays();
  }, []);

  const loadHomestays = async () => {
    try {
      const response = await apiService.getAdminHomestays();
      if (response.success) {
        setHomestays(response.data.homestays);
      }
    } catch (error) {
      console.error('Load homestays failed:', error);
      alert('Lỗi khi tải danh sách homestays');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleHomestayStatus = async (homestayId: number, currentStatus: boolean) => {
    try {
      const response = await apiService.updateHomestayStatus(homestayId, !currentStatus);
      if (response.success) {
        alert(response.message);
        loadHomestays(); // Reload homestays
      }
    } catch (error: any) {
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  if (loading) {
    return <div className="loading">Đang tải danh sách homestays...</div>;
  }

  return (
    <div className="homestays-tab">
      <div className="tab-header">
        <h2>Quản lý Homestays</h2>
        <span>Tổng số: {homestays.length} homestays</span>
      </div>

      <div className="homestays-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên</th>
              <th>Chủ nhà</th>
              <th>Giá/đêm</th>
              <th>Đánh giá</th>
              <th>Trạng thái</th>
              <th>Doanh thu</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {homestays.map(homestay => (
              <tr key={homestay.id}>
                <td>{homestay.id}</td>
                <td>{homestay.name}</td>
                <td>{homestay.host_name}</td>
                <td>{homestay.price_per_night.toLocaleString()} VND</td>
                <td>
                  <span className="rating">
                    ⭐ {homestay.rating_avg || 0} ({homestay.review_count})
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${homestay.is_available ? 'active' : 'inactive'}`}>
                    {homestay.is_available ? 'Đang hoạt động' : 'Đã khóa'}
                  </span>
                </td>
                <td>{homestay.total_revenue.toLocaleString()} VND</td>
                <td>
                  <button 
                    className={`btn btn-sm ${homestay.is_available ? 'btn-warning' : 'btn-success'}`}
                    onClick={() => handleToggleHomestayStatus(homestay.id, homestay.is_available)}
                  >
                    {homestay.is_available ? 'Khóa' : 'Kích hoạt'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;