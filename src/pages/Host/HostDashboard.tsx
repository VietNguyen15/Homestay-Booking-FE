import React, { useState, useEffect } from 'react';
import { Link, useNavigate,useLocation } from 'react-router-dom';
import { 
  FaHome, 
  FaMapMarkerAlt,
  FaCalendarCheck, 
  FaDollarSign, 
  FaChartBar,
  FaPlus,
  FaSignOutAlt,
  FaEdit,
  FaEye,
  FaTrash,
  FaCheck,
  FaTimes,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaCreditCard
} from 'react-icons/fa';
import { apiService } from '../../services/api';
import { authService } from '../../services/authService';
import './HostDashboard.css';

interface HostStats {
  totalHomestays: number;
  totalBookings: number;
  totalRevenue: number;
}

interface Booking {
  id: number;
  booking_code: string;
  homestay_name: string;
  user_name: string;
  user_email: string;
  user_phone: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  payment_status: string;
  created_at: string;
}

interface Homestay {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  price_per_night: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  is_available: boolean;
  is_featured: boolean;
  rating_avg: number;
  review_count: number;
  total_bookings: number;
  total_revenue: number;
  category_name: string;
  primary_image?: string;
}

interface PaymentMethod {
  id: number;
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
  qr_code_image: string;
  is_active: boolean;
  is_primary: boolean;
  created_at: string;
}

const HostDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [stats, setStats] = useState<HostStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [showEditForm, setShowEditForm] = useState<boolean>(false);
  const [editingHomestay, setEditingHomestay] = useState<Homestay | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

   const handleNavigation = (path: string) => {
    navigate(path);
  };


  // Form state for create/edit homestay
  const [homestayForm, setHomestayForm] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    price_per_night: '',
    max_guests: '',
    bedrooms: '',
    bathrooms: '',
    category_id: ''
  });

  useEffect(() => {
    const checkHostAccess = () => {
      if (!apiService.isAuthenticated()) {
        navigate('/login');
        return;
      }

      if (!apiService.isHost()) {
        alert('Bạn không có quyền truy cập trang host');
        navigate('/');
        return;
      }
    };

    checkHostAccess();
    loadDashboardData();
  }, [navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, homestaysResponse, bookingsResponse] = await Promise.all([
        apiService.getHostStats(),
        apiService.getHostHomestays(),
        apiService.getHostBookings()
      ]);

      if (statsResponse.success) {
        setStats(statsResponse.data.stats);
        setRecentBookings(statsResponse.data.recentBookings || []);
        setUpcomingBookings(statsResponse.data.upcomingBookings || []);
      }

      if (homestaysResponse.success) {
        setHomestays(homestaysResponse.data.homestays);
      }

      if (bookingsResponse.success) {
        setAllBookings(bookingsResponse.data.bookings);
      }
    } catch (error) {
      console.error('Load dashboard data failed:', error);
      alert('Lỗi khi tải dữ liệu dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout(navigate);
  };

  const handleCreateHomestay = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await apiService.createHomestay({
        ...homestayForm,
        price_per_night: parseFloat(homestayForm.price_per_night),
        max_guests: parseInt(homestayForm.max_guests),
        bedrooms: parseInt(homestayForm.bedrooms),
        bathrooms: parseInt(homestayForm.bathrooms),
        category_id: parseInt(homestayForm.category_id) || 1
      });

      if (response.success) {
        alert('Tạo homestay thành công!');
        setShowCreateForm(false);
        setHomestayForm({
          name: '',
          description: '',
          address: '',
          city: '',
          price_per_night: '',
          max_guests: '',
          bedrooms: '',
          bathrooms: '',
          category_id: ''
        });
        loadDashboardData();
      }
    } catch (error: any) {
      alert(error.message || 'Lỗi khi tạo homestay');
    }
  };

  const handleUpdateBookingStatus = async (bookingId: number, newStatus: string) => {
    try {
      const response = await apiService.updateBookingStatus(bookingId, newStatus);
      if (response.success) {
        alert(response.message);
        loadDashboardData();
      }
    } catch (error: any) {
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  const handleToggleHomestayStatus = async (homestayId: number, currentStatus: boolean) => {
    try {
      // Since we don't have this API yet, we'll implement a simple toggle
      // You'll need to add this API endpoint in the backend
      alert('Chức năng này đang được phát triển');
    } catch (error: any) {
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  const handleEditHomestay = (homestay: Homestay) => {
    setEditingHomestay(homestay);
    setHomestayForm({
      name: homestay.name,
      description: homestay.description,
      address: homestay.address,
      city: homestay.city,
      price_per_night: homestay.price_per_night.toString(),
      max_guests: homestay.max_guests.toString(),
      bedrooms: homestay.bedrooms.toString(),
      bathrooms: homestay.bathrooms.toString(),
      category_id: '1' // Default category
    });
    setShowEditForm(true);
  };

  const handleDeleteHomestay = async (homestayId: number) => {
    if (window.confirm('Bạn có chắc muốn xóa homestay này?')) {
      try {
        // You'll need to add delete homestay API endpoint
        alert('Chức năng xóa đang được phát triển');
      } catch (error: any) {
        alert(error.message || 'Lỗi khi xóa homestay');
      }
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <HostDashboardTab 
            stats={stats} 
            recentBookings={recentBookings}
            upcomingBookings={upcomingBookings}
            loading={loading}
            onUpdateBookingStatus={handleUpdateBookingStatus}
          />
        );
      case 'homestays':
        return (
          <HostHomestaysTab 
            homestays={homestays}
            loading={loading}
            onToggleStatus={handleToggleHomestayStatus}
            onEdit={handleEditHomestay}
            onDelete={handleDeleteHomestay}
          />
        );
      case 'bookings':
        return (
          <HostBookingsTab 
            bookings={allBookings}
            loading={loading}
            onUpdateBookingStatus={handleUpdateBookingStatus}
          />
        );
      default:
        return (
          <HostDashboardTab 
            stats={stats} 
            recentBookings={recentBookings}
            upcomingBookings={upcomingBookings}
            loading={loading}
            onUpdateBookingStatus={handleUpdateBookingStatus}
          />
        );
    }
  };

  if (loading && activeTab === 'dashboard') {
    return (
      <div className="host-dashboard loading">
        <div className="loading-spinner">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="host-dashboard">
      {/* Sidebar */}
      <div className="host-sidebar">
        <div className="sidebar-header">
          <h2>Host Dashboard</h2>
          <span>Quản lý homestay của bạn</span>
        </div>

       <nav className="sidebar-nav">
  {/* Các tab hiện tại */}
  <button 
    className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
    onClick={() => setActiveTab('dashboard')}
  >
    <FaChartBar />
    <span>Tổng quan</span>
  </button>

  <button 
    className={`nav-item ${activeTab === 'homestays' ? 'active' : ''}`}
    onClick={() => setActiveTab('homestays')}
  >
    <FaHome />
    <span>Homestays</span>
  </button>

  <button 
    className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
    onClick={() => setActiveTab('bookings')}
  >
    <FaCalendarCheck />
    <span>Bookings</span>
  </button>

  {/* Link đến Payment Methods - MỞ TRANG MỚI */}
  <button 
    className="nav-item"
    onClick={() => window.open('/host/payment-methods', '_self')}
    style={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: '10px',
      background: 'none',
      border: 'none',
      width: '100%',
      padding: '12px 16px',
      textAlign: 'left',
      cursor: 'pointer',
      color: '#6c757d'
    }}
  >
    <FaCreditCard />
    <span>Phương thức thanh toán</span>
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
      <div className="host-main">
        <header className="host-header">
          <h1>
            {activeTab === 'dashboard' && 'Tổng quan Homestay'}
            {activeTab === 'homestays' && 'Quản lý Homestays'}
            {activeTab === 'bookings' && 'Quản lý Bookings'}
          </h1>
          <div className="header-actions">
            {activeTab === 'homestays' && (
              <button 
                className="btn btn-primary"
                onClick={() => setShowCreateForm(true)}
              >
                <FaPlus />
                Thêm Homestay
              </button>
            )}
            <div className="user-info">
              <span>Xin chào, Host!</span>
            </div>
          </div>
        </header>

        <div className="host-content">
          {renderContent()}
        </div>
      </div>

      {/* Create Homestay Modal */}
      {showCreateForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Tạo Homestay Mới</h3>
              <button 
                className="close-btn"
                onClick={() => setShowCreateForm(false)}
              >
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleCreateHomestay} className="modal-form">
              <div className="form-group">
                <label>Tên homestay *</label>
                <input
                  type="text"
                  value={homestayForm.name}
                  onChange={(e) => setHomestayForm({...homestayForm, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Mô tả</label>
                <textarea
                  value={homestayForm.description}
                  onChange={(e) => setHomestayForm({...homestayForm, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Địa chỉ *</label>
                  <input
                    type="text"
                    value={homestayForm.address}
                    onChange={(e) => setHomestayForm({...homestayForm, address: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Thành phố *</label>
                  <input
                    type="text"
                    value={homestayForm.city}
                    onChange={(e) => setHomestayForm({...homestayForm, city: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Giá/đêm (VND) *</label>
                  <input
                    type="number"
                    value={homestayForm.price_per_night}
                    onChange={(e) => setHomestayForm({...homestayForm, price_per_night: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Số khách tối đa *</label>
                  <input
                    type="number"
                    value={homestayForm.max_guests}
                    onChange={(e) => setHomestayForm({...homestayForm, max_guests: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Số phòng ngủ *</label>
                  <input
                    type="number"
                    value={homestayForm.bedrooms}
                    onChange={(e) => setHomestayForm({...homestayForm, bedrooms: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Số phòng tắm *</label>
                  <input
                    type="number"
                    value={homestayForm.bathrooms}
                    onChange={(e) => setHomestayForm({...homestayForm, bathrooms: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateForm(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  Tạo Homestay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Host Dashboard Tab Component
const HostDashboardTab: React.FC<{ 
  stats: HostStats | null; 
  recentBookings: Booking[];
  upcomingBookings: Booking[];
  loading: boolean;
  onUpdateBookingStatus: (bookingId: number, status: string) => void;
}> = ({ stats, recentBookings, upcomingBookings, loading, onUpdateBookingStatus }) => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loadingPaymentMethods, setLoadingPaymentMethods] = useState<boolean>(false);

  // THÊM: Fetch payment methods
  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        setLoadingPaymentMethods(true);
        const response = await apiService.getHostPaymentMethods();
        if (response.success) {
          setPaymentMethods(response.data.payment_methods || []);
        }
      } catch (error) {
        console.error('Fetch payment methods failed:', error);
      } finally {
        setLoadingPaymentMethods(false);
      }
    };

    fetchPaymentMethods();
  }, []);

  if (loading || !stats) {
    return <div className="loading">Đang tải thống kê...</div>;
  }

  // THÊM: Hiển thị payment methods summary
  const renderPaymentMethodsSummary = () => {
    if (loadingPaymentMethods) {
      return <div className="payment-methods-loading">Đang tải phương thức thanh toán...</div>;
    }

    return (
      <div className="section-card payment-methods-summary">
        <div className="section-header">
          <h3>Phương Thức Thanh Toán</h3>
          <Link to="/host/payment-methods" className="btn btn-sm btn-outline">
            Quản lý
          </Link>
        </div>
        
        {paymentMethods.length > 0 ? (
          <div className="payment-methods-list">
            {paymentMethods.slice(0, 2).map(method => (
              <div key={method.id} className={`payment-method-item ${method.is_primary ? 'primary' : ''}`}>
                <div className="method-info">
                  <div className="bank-name">{method.bank_name}</div>
                  <div className="account-number">{method.account_number}</div>
                  {method.is_primary && <span className="primary-badge">Mặc định</span>}
                </div>
                {method.qr_code_image && (
                  <div className="qr-mini">
                    <img src={method.qr_code_image} alt="QR" />
                  </div>
                )}
              </div>
            ))}
            {paymentMethods.length > 2 && (
              <div className="more-methods">
                +{paymentMethods.length - 2} phương thức khác
              </div>
            )}
          </div>
        ) : (
          <div className="no-payment-methods">
            <p>Chưa thiết lập phương thức thanh toán</p>
            <Link to="/host/payment-methods" className="btn btn-sm btn-primary">
              Thêm ngay
            </Link>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="dashboard-tab">
      <div className="stats-grid">
        {/* Các stat cards hiện tại */}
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

        {/* THÊM: Payment Methods Stat Card */}
        <div className="stat-card">
          <div className="stat-icon payments">
            <FaCreditCard />
          </div>
          <div className="stat-info">
            <h3>{paymentMethods.length}</h3>
            <p>Phương thức thanh toán</p>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        {/* THÊM: Payment Methods Section */}
        {renderPaymentMethodsSummary()}

        {/* Upcoming Bookings */}
        <div className="section-card">
          <h3>Bookings sắp tới</h3>
          {upcomingBookings.length > 0 ? (
            <div className="bookings-list">
              {upcomingBookings.map(booking => (
                <div key={booking.id} className="booking-item">
                  <div className="booking-info">
                    <h4>{booking.homestay_name}</h4>
                    <p>Khách: {booking.user_name}</p>
                    <p>Ngày: {new Date(booking.check_in).toLocaleDateString('vi-VN')} → {new Date(booking.check_out).toLocaleDateString('vi-VN')}</p>
                    <p>Giá: {booking.total_price.toLocaleString()} VND</p>
                  </div>
                  <div className="booking-actions">
                    <span className={`status-badge ${booking.status}`}>
                      {booking.status === 'confirmed' ? 'Đã xác nhận' : 
                       booking.status === 'pending' ? 'Đang chờ' : booking.status}
                    </span>
                    {booking.status === 'confirmed' && (
                      <button 
                        className="btn btn-sm btn-success"
                        onClick={() => onUpdateBookingStatus(booking.id, 'completed')}
                      >
                        Hoàn thành
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">Không có bookings sắp tới</p>
          )}
        </div>

        {/* Recent Bookings */}
        <div className="section-card">
          <h3>Bookings gần đây</h3>
          {recentBookings.length > 0 ? (
            <div className="bookings-list">
              {recentBookings.map(booking => (
                <div key={booking.id} className="booking-item">
                  <div className="booking-info">
                    <h4>{booking.homestay_name}</h4>
                    <p>Khách: {booking.user_name}</p>
                    <p>Ngày: {new Date(booking.check_in).toLocaleDateString('vi-VN')} → {new Date(booking.check_out).toLocaleDateString('vi-VN')}</p>
                    <p>Giá: {booking.total_price.toLocaleString()} VND</p>
                  </div>
                  <div className="booking-actions">
                    <span className={`status-badge ${booking.status}`}>
                      {booking.status === 'completed' ? 'Đã hoàn thành' : 
                       booking.status === 'confirmed' ? 'Đã xác nhận' : 
                       booking.status === 'pending' ? 'Đang chờ' : booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">Không có bookings gần đây</p>
          )}
        </div>
      </div>
    </div>
  );
};

// Host Homestays Tab Component - UPDATED
const HostHomestaysTab: React.FC<{ 
  homestays: Homestay[];
  loading: boolean;
  onToggleStatus: (homestayId: number, currentStatus: boolean) => Promise<void>;
  onEdit: (homestay: Homestay) => void;
  onDelete: (homestayId: number) => Promise<void>;
}> = ({ homestays, loading, onToggleStatus, onEdit, onDelete }) => {
  if (loading) {
    return <div className="loading">Đang tải danh sách homestays...</div>;
  }

  return (
    <div className="homestays-tab">
      <div className="tab-header">
        <h2>Quản lý Homestays</h2>
        <span>Tổng số: {homestays.length} homestays</span>
      </div>

      {homestays.length > 0 ? (
        <div className="homestays-grid">
          {homestays.map(homestay => (
            <div key={homestay.id} className="homestay-card">
              <div className="homestay-image">
                <img 
                  src={homestay.primary_image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'} 
                  alt={homestay.name}
                />
                <div className="homestay-status">
                  <span className={`status-badge ${homestay.is_available ? 'active' : 'inactive'}`}>
                    {homestay.is_available ? 'Đang hoạt động' : 'Đã khóa'}
                  </span>
                </div>
              </div>
              
              <div className="homestay-info">
                <h3>{homestay.name}</h3>
                <p className="price">{homestay.price_per_night.toLocaleString()} VND/đêm</p>
                <p className="details">
                  {homestay.max_guests} khách • {homestay.bedrooms} phòng • {homestay.bathrooms} tắm
                </p>
                <div className="homestay-stats">
                  <span>⭐ {homestay.rating_avg || 0} ({homestay.review_count})</span>
                  <span>{homestay.total_bookings} bookings</span>
                </div>
                <div className="homestay-revenue">
                  Doanh thu: {homestay.total_revenue.toLocaleString()} VND
                </div>
                <div className="homestay-location">
                  <FaMapMarkerAlt /> {homestay.city}
                </div>
              </div>

              <div className="homestay-actions">
                <button 
                  className="btn btn-sm btn-primary"
                  onClick={() => onEdit(homestay)}
                >
                  <FaEdit />
                  Sửa
                </button>
                <button 
                  className={`btn btn-sm ${homestay.is_available ? 'btn-warning' : 'btn-success'}`}
                  onClick={() => onToggleStatus(homestay.id, homestay.is_available)}
                >
                  {homestay.is_available ? <FaTimes /> : <FaCheck />}
                  {homestay.is_available ? 'Khóa' : 'Kích hoạt'}
                </button>
                <button 
                  className="btn btn-sm btn-danger"
                  onClick={() => onDelete(homestay.id)}
                >
                  <FaTrash />
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>Bạn chưa có homestay nào</h3>
          <p>Bắt đầu bằng cách tạo homestay đầu tiên của bạn</p>
        </div>
      )}
    </div>
  );
};

// Host Bookings Tab Component
// Host Bookings Tab Component - UPDATED
const HostBookingsTab: React.FC<{ 
  bookings: Booking[];
  loading: boolean;
  onUpdateBookingStatus: (bookingId: number, status: string) => void;
}> = ({ bookings, loading, onUpdateBookingStatus }) => {
  if (loading) {
    return <div className="loading">Đang tải danh sách bookings...</div>;
  }

  return (
    <div className="bookings-tab">
      <div className="tab-header">
        <h2>Quản lý Bookings</h2>
        <span>Tổng số: {bookings.length} bookings</span>
      </div>

      {bookings.length > 0 ? (
        <div className="bookings-table">
          <table>
            <thead>
              <tr>
                <th>Mã Booking</th>
                <th>Homestay</th>
                <th>Khách hàng</th>
                <th>Ngày</th>
                <th>Số khách</th>
                <th>Giá</th>
                <th>Trạng thái</th>
                <th>Thanh toán</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking.id}>
                  <td>
                    <strong>{booking.booking_code}</strong>
                  </td>
                  <td>{booking.homestay_name}</td>
                  <td>
                    <div className="user-contact">
                      <FaUser />
                      <span>{booking.user_name}</span>
                    </div>
                    <div className="user-contact">
                      <FaEnvelope />
                      <span>{booking.user_email}</span>
                    </div>
                    {booking.user_phone && (
                      <div className="user-contact">
                        <FaPhone />
                        <span>{booking.user_phone}</span>
                      </div>
                    )}
                  </td>
                  <td>
                    {new Date(booking.check_in).toLocaleDateString('vi-VN')} → {' '}
                    {new Date(booking.check_out).toLocaleDateString('vi-VN')}
                  </td>
                  <td>{booking.guests} khách</td>
                  <td>{booking.total_price.toLocaleString()} VND</td>
                  <td>
                    <span className={`status-badge ${booking.status}`}>
                      {booking.status === 'pending' && 'Đang chờ'}
                      {booking.status === 'confirmed' && 'Đã xác nhận'}
                      {booking.status === 'completed' && 'Đã hoàn thành'}
                      {booking.status === 'cancelled' && 'Đã hủy'}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${booking.payment_status}`}>
                      {booking.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </span>
                  </td>
                  <td>
                    <div className="booking-actions">
                      {booking.status === 'pending' && (
                        <>
                          <button 
                            className="btn btn-sm btn-success"
                            onClick={() => onUpdateBookingStatus(booking.id, 'confirmed')}
                          >
                            <FaCheck />
                            Xác nhận
                          </button>
                          <button 
                            className="btn btn-sm btn-warning"
                            onClick={() => onUpdateBookingStatus(booking.id, 'cancelled')}
                          >
                            <FaTimes />
                            Hủy
                          </button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => onUpdateBookingStatus(booking.id, 'completed')}
                        >
                          <FaCheck />
                          Hoàn thành
                        </button>
                      )}
                      {(booking.status === 'completed' || booking.status === 'cancelled') && (
                        <span className="no-actions">Không có hành động</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <h3>Chưa có bookings</h3>
          <p>Các bookings của bạn sẽ xuất hiện ở đây</p>
        </div>
      )}
    </div>
  );
};

export default HostDashboard;