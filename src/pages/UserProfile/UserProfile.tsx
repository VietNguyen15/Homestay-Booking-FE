import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useSearchParams, Navigate } from 'react-router-dom';
import { 
  FaUser, FaHeart, FaHistory, FaLock, FaEdit, FaSave, FaTimes, 
  FaCreditCard, FaQrcode, FaPrint, FaCheckCircle, FaCopy, FaWhatsapp 
} from 'react-icons/fa';
import { apiService } from '../../services/api';
import HomestayCard from '../../components/HomestayCard/HomestayCard';
import './UserProfile.css';

interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  phone: string;
  avatar: string;
  role: string;
  is_verified: boolean;
  created_at: string;
}

interface Homestay {
  id: number;
  name: string;
  location: string;
  price_per_night: number;
  rating_avg: number;
  review_count: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  primary_image?: string;
  is_favorite?: boolean;
}

interface Booking {
  id: number;
  booking_code: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  payment_status: string;
  special_requests: string;
  created_at: string;
  homestay_name: string;
  homestay_address: string;
  homestay_city: string;
  homestay_image: string;
  host_name: string;
  host_phone: string;
}

// CẬP NHẬT ĐÚNG THEO BACKEND MỚI (rất quan trọng!)
interface VietQRData {
  require_manual_transfer?: boolean;
  qr_image_url?: string;          // ← Đây là cái mới, thay cho qr_code cũ
  manual_transfer?: any;
  bank_info: {
    bank_name: string;
    account_number: string;
    account_holder: string;
    amount: number;
    description: string;
  };
}

const UserProfilePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>('bookings');
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<Homestay[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editing, setEditing] = useState<boolean>(false);
  const [editForm, setEditForm] = useState<Partial<User>>({});
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  // State cho modal thanh toán
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showQRModal, setShowQRModal] = useState<boolean>(false);
  const [vietQRData, setVietQRData] = useState<VietQRData | null>(null);
  const [isGeneratingQR, setIsGeneratingQR] = useState<boolean>(false);
  const [showManualPayment, setShowManualPayment] = useState<boolean>(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [paymentProof, setPaymentProof] = useState<string>('');
  const [copiedField, setCopiedField] = useState<string>('');

  useEffect(() => {
    const tab = searchParams.get('tab') || 'bookings';
    setActiveTab(tab);
    fetchUserData();
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === 'favorites') {
      fetchFavorites();
    } else if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab]);

  const fetchUserData = async () => {
    if (!apiService.isAuthenticated()) return;
    
    setLoading(true);
    try {
      const response = await apiService.getUserProfile();
      if (response.success) {
        setUser(response.data.user);
        setEditForm(response.data.user);
      }
    } catch (error) {
      console.error('Fetch user data failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const response = await apiService.getUserFavorites();
      if (response.success) {
        setFavorites(response.data.favorites);
      }
    } catch (error) {
      console.error('Fetch favorites failed:', error);
    }
  };

  const fetchBookings = async () => {
    try {
      console.log('Fetching user bookings...');
      const response = await apiService.getUserBookings();
      console.log('Bookings response:', response);
      
      if (response.success) {
        setBookings(response.data.bookings);
      } else {
        console.error('Failed to fetch bookings:', response.message);
      }
    } catch (error) {
      console.error('Fetch bookings failed:', error);
    }
  };

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };

  const handleEditChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await apiService.updateUserProfile(editForm);

      if (response.success) {
        setUser(prev => prev ? { ...prev, ...editForm } : null);
        setEditing(false);
        alert('Cập nhật thông tin thành công');
      } else {
        alert(response.message || 'Cập nhật thất bại');
      }
    } catch (error: any) {
      console.error('Update profile failed:', error);
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  const handlePasswordUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      alert('Mật khẩu mới không khớp');
      return;
    }

    if (passwordForm.new_password.length < 6) {
      alert('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    try {
      const response = await apiService.changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      });

      if (response.success) {
        setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
        alert('Đổi mật khẩu thành công');
      } else {
        alert(response.message || 'Đổi mật khẩu thất bại');
      }
    } catch (error: any) {
      console.error('Change password failed:', error);
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (!window.confirm('Bạn có chắc muốn hủy booking này?')) return;

    try {
      console.log('Cancelling booking:', bookingId);
      const response = await apiService.cancelBooking(bookingId);

 
      if (response.success) {
        alert('Đã hủy booking thành công');
        fetchBookings();
      } else {
        alert(' ' + (response.message || 'Hủy booking thất bại'));
      }
    } catch (error: any) {
      console.error('Cancel booking failed:', error);
      alert(' ' + (error.message || 'Có lỗi xảy ra khi hủy booking'));
    }
  };

  const handlePayment = async (booking: Booking) => {
    setSelectedBooking(booking);
    setIsGeneratingQR(true);
    setShowQRModal(true);
    setVietQRData(null);

    try {
      console.log('Generating VietQR for booking:', booking.id);
      const response = await apiService.generateVietQRCode(booking.id);

      if (response.success) {
        setVietQRData(response.data);
      } else {
        alert(' ' + (response.message || 'Lỗi tạo mã thanh toán'));
        setShowQRModal(false);
      }
    } catch (error: any) {
      console.error('Generate VietQR failed:', error);
      alert(' ' + (error.message || 'Lỗi kết nối'));
      setShowQRModal(false);
    } finally {
      setIsGeneratingQR(false);
    }
  };

  const handleManualPaymentConfirm = async () => {
    if (!selectedBooking || !transactionId.trim()) {
      alert('Vui lòng nhập mã giao dịch');
      return;
    }

    try {
      const response = await apiService.confirmManualPayment(
        selectedBooking.id, 
        transactionId, 
        paymentProof
      );

      if (response.success) {
        alert('Đã gửi thông tin thanh toán! Vui lòng chờ xác nhận từ quản trị viên.');
        setShowQRModal(false);
        setShowManualPayment(false);
        setTransactionId('');
        setPaymentProof('');
        fetchBookings();
      } else {
        alert(' ' + (response.message || 'Lỗi xác nhận thanh toán'));
      }
    } catch (error: any) {
      console.error('Manual payment confirmation failed:', error);
      alert(' ' + (error.message || 'Lỗi xác nhận thanh toán'));
    }
  };

  const handlePrintInvoice = (booking: Booking) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Hóa đơn ${booking.booking_code}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
              .header { text-align: center; margin-bottom: 30px; }
              .invoice-details { margin-bottom: 20px; }
              .section { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 8px; }
              .total { font-size: 20px; font-weight: bold; border-top: 3px double #000; padding-top: 15px; text-align: right; }
              @media print { body { print-color-adjust: exact; } }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>HÓA ĐƠN THANH TOÁN HOMESTAY</h1>
              <p>Mã booking: <strong>${booking.booking_code}</strong></p>
            </div>
            <div class="invoice-details">
              <div class="section">
                <h3>Thông tin Homestay</h3>
                <p><strong>${booking.homestay_name}</strong></p>
                <p>${booking.homestay_address}, ${booking.homestay_city}</p>
              </div>
              <div class="section">
                <h3>Thông tin đặt phòng</h3>
                <p>Nhận phòng: ${new Date(booking.check_in).toLocaleDateString('vi-VN')}</p>
                <p>Trả phòng: ${new Date(booking.check_out).toLocaleDateString('vi-VN')}</p>
                <p>Số khách: ${booking.guests} người</p>
              </div>
              <div class="section">
                <h3>Thanh toán</h3>
                <p>Tổng tiền: <strong>${booking.total_price.toLocaleString()} VND</strong></p>
                <p>Trạng thái: ${booking.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}</p>
              </div>
            </div>
            <div class="total">
              TỔNG CỘNG: ${booking.total_price.toLocaleString()} VND
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const getStatusColor = (status: string): string => {
    const statusColors: { [key: string]: string } = {
      'pending': '#ffc107',
      'confirmed': '#17a2b8', 
      'completed': '#28a745',
      'cancelled': '#dc3545'
    };
    return statusColors[status] || '#6c757d';
  };

  const getStatusText = (status: string): string => {
    const statusTexts: { [key: string]: string } = {
      'pending': 'Chờ xác nhận',
      'confirmed': 'Đã xác nhận',
      'completed': 'Đã hoàn thành',
      'cancelled': 'Đã hủy'
    };
    return statusTexts[status] || status;
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  if (!apiService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (loading && !user) {
    return (
      <div className="user-profile-page loading">
        <div className="container">
          <div className="loading-content">
            <div className="skeleton-sidebar"></div>
            <div className="skeleton-main"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="user-profile-page">
      <div className="container">
        <div className="profile-content">
          {/* Sidebar */}
          <div className="profile-sidebar">
            <div className="user-info">
              <div className="avatar">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.full_name} />
                ) : (
                  <div className="avatar-placeholder">
                    <FaUser />
                  </div>
                )}
              </div>
              <h3>{user?.full_name}</h3>
              <p className="email">{user?.email}</p>
              <p className="member-since">
                Thành viên từ {user?.created_at ? new Date(user.created_at).toLocaleDateString('vi-VN') : ''}
              </p>
            </div>

            <nav className="profile-nav">
              <button
                className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
                onClick={() => handleTabChange('bookings')}
              >
                <FaHistory />
                Lịch sử đặt phòng
              </button>
              <button
                className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => handleTabChange('profile')}
              >
                <FaUser />
                Thông tin cá nhân
              </button>
              <button
                className={`nav-item ${activeTab === 'favorites' ? 'active' : ''}`}
                onClick={() => handleTabChange('favorites')}
              >
                <FaHeart />
                Yêu thích
              </button>
              <button
                className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
                onClick={() => handleTabChange('security')}
              >
                <FaLock />
                Bảo mật
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="profile-main">
            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <div className="tab-content">
                <div className="tab-header">
                  <h2>Lịch sử đặt phòng</h2>
                  <div className="booking-stats">
                    <span className="stat-item">
                      Tổng: <strong>{bookings.length}</strong>
                    </span>
                    <span className="stat-item">
                      Đang chờ: <strong>{bookings.filter(b => b.status === 'pending').length}</strong>
                    </span>
                    <span className="stat-item">
                      Đã xác nhận: <strong>{bookings.filter(b => b.status === 'confirmed').length}</strong>
                    </span>
                  </div>
                </div>

                {bookings.length > 0 ? (
                  <div className="bookings-list">
                    {bookings.map(booking => (
                      <div key={booking.id} className="booking-card">
                        <div className="booking-image">
                          <img src={booking.homestay_image} alt={booking.homestay_name} />
                        </div>
                        <div className="booking-details">
                          <div className="booking-header">
                            <h4>{booking.homestay_name}</h4>
                            <span className="booking-code">#{booking.booking_code}</span>
                          </div>
                          
                          <div className="booking-info">
                            <div className="info-item">
                              <span>{new Date(booking.check_in).toLocaleDateString('vi-VN')} - {new Date(booking.check_out).toLocaleDateString('vi-VN')}</span>
                            </div>
                            <div className="info-item">
                              <span>{booking.guests} khách</span>
                            </div>
                            <div className="info-item">
                              <span>{booking.homestay_address}, {booking.homestay_city}</span>
                            </div>
                            {booking.special_requests && (
                              <div className="info-item">
                                <span>{booking.special_requests}</span>
                              </div>
                            )}
                          </div>

                          <div className="booking-meta">
                            <div className="status-section">
                              <span 
                                className="status-badge"
                                style={{ backgroundColor: getStatusColor(booking.status) }}
                              >
                                {getStatusText(booking.status)}
                              </span>
                              <span className="payment-status">
                                {booking.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                              </span>
                            </div>
                            <div className="price-section">
                              <span className="price">{booking.total_price.toLocaleString()} VND</span>
                              <span className="booking-date">
                                Đặt ngày: {new Date(booking.created_at).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                          </div>

                          <div className="booking-actions">
                            {booking.status === 'pending' && booking.payment_status !== 'paid' && (
                              <button 
                                className="btn btn-primary btn-sm"
                                onClick={() => handlePayment(booking)}
                              >
                                <FaCreditCard />
                                Thanh toán QR
                              </button>
                            )}
                            
                            <button 
                              className="btn btn-secondary btn-sm"
                              onClick={() => handlePrintInvoice(booking)}
                            >
                              <FaPrint />
                              In hóa đơn
                            </button>

                            {(booking.status === 'pending' || booking.status === 'confirmed') && (
                              <button 
                                className="btn btn-danger btn-sm"
                                onClick={() => handleCancelBooking(booking.id)}
                              >
                                <FaTimes />
                                Hủy booking
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <FaHistory size={48} />
                    <h3>Chưa có đặt phòng nào</h3>
                    <p>Bạn chưa có đặt phòng nào. Hãy khám phá và đặt homestay đầu tiên!</p>
                    <a href="/homestays" className="btn btn-primary">
                      Khám phá homestay
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="tab-content">
                <div className="tab-header">
                  <h2>Thông tin cá nhân</h2>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setEditing(!editing)}
                  >
                    {editing ? <FaTimes /> : <FaEdit />}
                    {editing ? 'Hủy' : 'Chỉnh sửa'}
                  </button>
                </div>

                {editing ? (
                  <form onSubmit={handleProfileUpdate} className="profile-form">
                    <div className="form-grid">
                      <div className="input-group">
                        <label>Họ và tên</label>
                        <input
                          type="text"
                          name="full_name"
                          value={editForm.full_name || ''}
                          onChange={handleEditChange}
                          required
                        />
                      </div>
                      <div className="input-group">
                        <label>Số điện thoại</label>
                        <input
                          type="tel"
                          name="phone"
                          value={editForm.phone || ''}
                          onChange={handleEditChange}
                        />
                      </div>
                      <div className="input-group">
                        <label>Email</label>
                        <input
                          type="email"
                          value={user?.email || ''}
                          disabled
                          className="disabled"
                        />
                        <small>Email không thể thay đổi</small>
                      </div>
                      <div className="input-group">
                        <label>Tên đăng nhập</label>
                        <input
                          type="text"
                          value={user?.username || ''}
                          disabled
                          className="disabled"
                        />
                      </div>
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary">
                        <FaSave />
                        Lưu thay đổi
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="profile-info">
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Họ và tên</label>
                        <span>{user?.full_name}</span>
                      </div>
                      <div className="info-item">
                        <label>Email</label>
                        <span>{user?.email}</span>
                      </div>
                      <div className="info-item">
                        <label>Số điện thoại</label>
                        <span>{user?.phone || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="info-item">
                        <label>Tên đăng nhập</label>
                        <span>{user?.username}</span>
                      </div>
                      <div className="info-item">
                        <label>Vai trò</label>
                        <span className={`role-badge ${user?.role}`}>
                          {user?.role === 'user' ? 'Người dùng' : 
                           user?.role === 'host' ? 'Chủ nhà' : 'Quản trị viên'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <div className="tab-content">
                <h2>Homestay yêu thích</h2>
                {favorites.length > 0 ? (
                  <div className="favorites-grid">
                    {favorites.map(homestay => (
                      <HomestayCard key={homestay.id} homestay={homestay} />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <FaHeart size={48} />
                    <h3>Chưa có homestay yêu thích</h3>
                    <p>Hãy thêm homestay vào danh sách yêu thích để dễ dàng tìm lại sau này!</p>
                  </div>
                )}
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="tab-content">
                <h2>Đổi mật khẩu</h2>
                <form onSubmit={handlePasswordUpdate} className="security-form">
                  <div className="input-group">
                    <label>Mật khẩu hiện tại</label>
                    <input
                      type="password"
                      name="current_password"
                      value={passwordForm.current_password}
                      onChange={handlePasswordChange}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label>Mật khẩu mới</label>
                    <input
                      type="password"
                      name="new_password"
                      value={passwordForm.new_password}
                      onChange={handlePasswordChange}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="input-group">
                    <label>Xác nhận mật khẩu mới</label>
                    <input
                      type="password"
                      name="confirm_password"
                      value={passwordForm.confirm_password}
                      onChange={handlePasswordChange}
                      required
                      minLength={6}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <FaLock />
                    Đổi mật khẩu
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL THANH TOÁN - ĐÃ SỬA HOÀN HẢO */}
      {showQRModal && selectedBooking && (
        <div className="modal-overlay" onClick={() => setShowQRModal(false)}>
          <div className="modal-content vietqr-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Thanh toán Booking #{selectedBooking.booking_code}</h3>
              <button className="close-btn" onClick={() => setShowQRModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="modal-body">
              {isGeneratingQR ? (
                <div className="text-center py-5">
                  <div className="loading-spinner"></div>
                  <p>Đang tạo mã QR...</p>
                </div>
              ) : vietQRData?.require_manual_transfer ? (
                // Ngân hàng không hỗ trợ QR
                <div className="manual-only text-center">
                  <h4>Ngân hàng chưa hỗ trợ quét QR tự động</h4>
                  <p className="mb-4">Vui lòng chuyển khoản thủ công:</p>
                  <div className="bank-details-large">
                    <p><strong>Ngân hàng:</strong> {vietQRData.bank_info.bank_name}</p>
                    <p><strong>STK:</strong> {vietQRData.bank_info.account_number}</p>
                    <p><strong>Chủ TK:</strong> {vietQRData.bank_info.account_holder}</p>
                    <p><strong>Số tiền:</strong> <span className="amount">{vietQRData.bank_info.amount.toLocaleString()} VND</span></p>
                    <p><strong>Nội dung:</strong> {vietQRData.bank_info.description}</p>
                  </div>
                </div>
              ) : (
                // Có QR - hiển thị đẹp nhất
                <div className="payment-grid">
                  {/* QR CODE */}
                  {vietQRData?.qr_image_url && (
                    <div className="qr-section">
                      <h4>Quét QR để thanh toán ngay</h4>
                      <div className="qr-container">
                        <img 
                          src={vietQRData.qr_image_url} 
                          alt="VietQR" 
                          className="qr-image-big"
                          style={{ maxWidth: '280px', width: '100%', height: 'auto' }}
                        />
                      </div>
                      <p className="text-center text-sm text-gray-600 mt-3">
                        Dùng MB Bank, Techcombank, Cake, Timo, BIDV, VPBank...<br />
                        Quét là tự động điền đủ tiền + nội dung
                      </p>
                    </div>
                  )}

                  {/* Thông tin chuyển khoản */}
                  <div className="bank-info-section">
                    <h4>Hoặc chuyển khoản thủ công</h4>
                    <div className="bank-info-grid">
                      <div className="info-row">
                        <strong>Ngân hàng</strong>
                        <span>{vietQRData?.bank_info.bank_name}</span>
                      </div>
                      <div className="info-row">
                        <strong>Số tài khoản</strong>
                        <div className="copy-wrapper">
                          <span>{vietQRData?.bank_info.account_number}</span>
                          <button onClick={() => copyToClipboard(vietQRData!.bank_info.account_number, 'acc')}>
                            <FaCopy /> {copiedField === 'acc' ? 'Đã copy!' : ''}
                          </button>
                        </div>
                      </div>
                      <div className="info-row">
                        <strong>Chủ tài khoản</strong>
                        <span>{vietQRData?.bank_info.account_holder}</span>
                      </div>
                      <div className="info-row">
                        <strong>Số tiền</strong>
                        <span className="amount">{vietQRData?.bank_info.amount.toLocaleString()} VND</span>
                      </div>
                      <div className="info-row">
                        <strong>Nội dung CK</strong>
                        <div className="copy-wrapper">
                          <span>{vietQRData?.bank_info.description}</span>
                          <button onClick={() => copyToClipboard(vietQRData!.bank_info.description, 'desc')}>
                            <FaCopy /> {copiedField === 'desc' ? 'Đã copy!' : ''}
                          </button>
                        </div>
                      </div>
                    </div>

                    <button 
                      className="btn btn-whatsapp-full mt-4"
                      onClick={() => {
                        const msg = `Thanh toán booking ${selectedBooking.booking_code}\n\n` +
                          `Ngân hàng: ${vietQRData?.bank_info.bank_name}\n` +
                          `STK: ${vietQRData?.bank_info.account_number}\n` +
                          `Chủ TK: ${vietQRData?.bank_info.account_holder}\n` +
                          `Số tiền: ${vietQRData?.bank_info.amount.toLocaleString()} VND\n` +
                          `Nội dung: ${vietQRData?.bank_info.description}`;
                        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
                      }}
                    >
                      <FaWhatsapp /> Chia sẻ qua WhatsApp
                    </button>
                  </div>
                </div>
              )}

              {/* Form xác nhận đã chuyển */}
              <div className="confirm-section mt-5 p-4 bg-light rounded">
                <h4 className="mb-3"><FaCheckCircle /> Tôi đã chuyển khoản xong</h4>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label">Mã giao dịch ngân hàng <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="VD: FT1234567890123"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Link ảnh biên lai (tùy chọn)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Dán link ảnh từ imgur, google drive..."
                      value={paymentProof}
                      onChange={(e) => setPaymentProof(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowQRModal(false)}>
                Đóng
              </button>
              <button 
                className="btn btn-success btn-lg"
                onClick={handleManualPaymentConfirm}
                disabled={!transactionId.trim()}
              >
                <FaCheckCircle /> Đã chuyển khoản xong
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;