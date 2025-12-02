import React, { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaCalendar, FaUserFriends, FaCreditCard, FaHome, FaQrcode } from 'react-icons/fa';
import { apiService } from '../../services/api';
import './BookingPage.css';

interface Homestay {
  id: number;
  name: string;
  price_per_night: number;
  max_guests: number;
  address: string;
  city: string;
  primary_image?: string;
  host_id: number; // THÊM host_id
}

interface BookingData {
  homestay_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  special_requests: string;
}

interface PaymentMethod {
  id: number;
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
  qr_code_image: string;
  is_primary: boolean;
}

const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [homestay, setHomestay] = useState<Homestay | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showPaymentMethods, setShowPaymentMethods] = useState<boolean>(false);
  const [hostPaymentMethods, setHostPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [bookingId, setBookingId] = useState<number | null>(null);

  const [bookingData, setBookingData] = useState<BookingData>({
    homestay_id: parseInt(id || '0'),
    check_in: '',
    check_out: '',
    guests: 1,
    special_requests: ''
  });

  useEffect(() => {
    const fetchHomestayDetail = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const response = await apiService.getHomestayDetail(id);
        if (response.success) {
          setHomestay(response.data.homestay);
          setBookingData(prev => ({
            ...prev,
            homestay_id: response.data.homestay.id
          }));
        }
      } catch (error) {
        console.error('Fetch homestay detail failed:', error);
        alert('Lỗi khi tải thông tin homestay');
      } finally {
        setLoading(false);
      }
    };

    fetchHomestayDetail();
  }, [id]);

  // THÊM: Fetch host payment methods
  const fetchHostPaymentMethods = async (hostId: number) => {
    try {
      // Sử dụng API mới để lấy payment methods của host
      const response = await apiService.getHostPaymentMethodsByBooking(bookingId || 0);
      
      if (response.success && response.data.payment_methods.length > 0) {
        setHostPaymentMethods(response.data.payment_methods);
        setSelectedPaymentMethod(response.data.payment_methods[0]); // Chọn method đầu tiên
      } else {
        alert('Host chưa thiết lập phương thức thanh toán. Vui lòng liên hệ host.');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Fetch host payment methods failed:', error);
      alert('Lỗi khi tải phương thức thanh toán của host');
      return false;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setBookingData(prev => ({
      ...prev,
      [name]: name === 'guests' ? parseInt(value) : value
    }));
  };

  const calculateTotal = (): number => {
    if (!bookingData.check_in || !bookingData.check_out || !homestay) return 0;
    
    const checkInDate = new Date(bookingData.check_in);
    const checkOutDate = new Date(bookingData.check_out);
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    
    return homestay.price_per_night * nights;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!apiService.isAuthenticated()) {
      alert('Vui lòng đăng nhập để đặt phòng');
      navigate('/login');
      return;
    }

    if (!bookingData.check_in || !bookingData.check_out) {
      alert('Vui lòng chọn ngày nhận phòng và trả phòng');
      return;
    }

    if (bookingData.guests < 1) {
      alert('Số khách phải lớn hơn 0');
      return;
    }

    setSubmitting(true);
    try {
      // Bước 1: Tạo booking
      const response = await apiService.createBooking(bookingData);

      if (response.success) {
        const newBookingId = response.data.booking.id;
        setBookingId(newBookingId);
        
        // Bước 2: Lấy payment methods của host
        if (homestay) {
          const hasPaymentMethods = await fetchHostPaymentMethods(homestay.host_id);
          if (hasPaymentMethods) {
            setShowPaymentMethods(true);
          } else {
            // Nếu host không có payment methods, vẫn cho tiếp tục
            navigate(`/booking-confirmation/${newBookingId}`);
          }
        }
      } else {
        alert(response.message || 'Đặt phòng thất bại');
      }
    } catch (error: any) {
      console.error('Booking failed:', error);
      alert(error.message || 'Có lỗi xảy ra khi đặt phòng');
    } finally {
      setSubmitting(false);
    }
  };

  // THÊM: Xử lý thanh toán
  const handlePayment = async () => {
    if (!bookingId || !selectedPaymentMethod) {
      alert('Vui lòng chọn phương thức thanh toán');
      return;
    }

    try {
      // Tạo VietQR code
      const qrResponse = await apiService.generateVietQRCode(bookingId);
      
      if (qrResponse.success) {
        // Chuyển đến trang xác nhận với thông tin thanh toán
        navigate(`/booking-confirmation/${bookingId}`, {
          state: {
            paymentInfo: qrResponse.data,
            selectedPaymentMethod: selectedPaymentMethod
          }
        });
      } else {
        alert('Lỗi khi tạo mã thanh toán');
      }
    } catch (error: any) {
      console.error('Payment failed:', error);
      alert(error.message || 'Có lỗi xảy ra khi xử lý thanh toán');
    }
  };

  // THÊM: Hiển thị payment methods
  const renderPaymentMethods = () => {
    if (!showPaymentMethods) return null;

    return (
      <div className="payment-methods-modal">
        <div className="modal-content">
          <div className="modal-header">
            <h3>Chọn phương thức thanh toán</h3>
            <button 
              className="close-btn"
              onClick={() => setShowPaymentMethods(false)}
            >
              &times;
            </button>
          </div>

          <div className="payment-methods-list">
            {hostPaymentMethods.map(method => (
              <div 
                key={method.id} 
                className={`payment-method-card ${selectedPaymentMethod?.id === method.id ? 'selected' : ''}`}
                onClick={() => setSelectedPaymentMethod(method)}
              >
                <div className="method-header">
                  <h4>{method.bank_name}</h4>
                  {method.is_primary && <span className="primary-badge">Mặc định</span>}
                </div>
                <div className="method-details">
                  <p><strong>Số tài khoản:</strong> {method.account_number}</p>
                  <p><strong>Chủ tài khoản:</strong> {method.account_holder}</p>
                </div>
                {method.qr_code_image && (
                  <div className="qr-preview">
                    <img src={method.qr_code_image} alt="QR Code" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button 
              className="btn btn-secondary"
              onClick={() => setShowPaymentMethods(false)}
            >
              Quay lại
            </button>
            <button 
              className="btn btn-primary"
              onClick={handlePayment}
              disabled={!selectedPaymentMethod}
            >
              <FaQrcode />
              Thanh toán với {selectedPaymentMethod?.bank_name}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const getMinDate = (): string => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMinCheckOutDate = (): string => {
    if (!bookingData.check_in) return getMinDate();
    const checkInDate = new Date(bookingData.check_in);
    checkInDate.setDate(checkInDate.getDate() + 1);
    return checkInDate.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="booking-page loading">
        <div className="container">
          <div className="loading-content">
            <div className="skeleton-header"></div>
            <div className="skeleton-form"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!homestay) {
    return (
      <div className="booking-page not-found">
        <div className="container">
          <div className="not-found-content">
            <h2>Homestay không tồn tại</h2>
            <p>Homestay bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.</p>
            <Link to="/homestays" className="btn btn-primary">
              Quay lại danh sách homestay
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const total = calculateTotal();
  const nights = total / homestay.price_per_night;

  return (
    <div className="booking-page">
      <div className="container">
        {/* Header */}
        <div className="booking-header">
          <button 
            className="back-btn"
            onClick={() => navigate(-1)}
          >
            <FaArrowLeft />
            Quay lại
          </button>
          <h1>Đặt phòng</h1>
        </div>

        <div className="booking-content">
          {/* Booking Form */}
          <div className="booking-form-section">
            <form onSubmit={handleSubmit} className="booking-form">
              <div className="form-section">
                <h3>
                  <FaCalendar />
                  Chọn ngày
                </h3>
                <div className="date-inputs">
                  <div className="input-group">
                    <label>Ngày nhận phòng</label>
                    <input
                      type="date"
                      name="check_in"
                      value={bookingData.check_in}
                      onChange={handleInputChange}
                      min={getMinDate()}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label>Ngày trả phòng</label>
                    <input
                      type="date"
                      name="check_out"
                      value={bookingData.check_out}
                      onChange={handleInputChange}
                      min={getMinCheckOutDate()}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>
                  <FaUserFriends />
                  Số khách
                </h3>
                <div className="input-group">
                  <label>Số lượng khách</label>
                  <select
                    name="guests"
                    value={bookingData.guests}
                    onChange={handleInputChange}
                    required
                  >
                    {[...Array(homestay.max_guests)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} khách
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-section">
                <h3>Yêu cầu đặc biệt</h3>
                <div className="input-group">
                  <textarea
                    name="special_requests"
                    value={bookingData.special_requests}
                    onChange={handleInputChange}
                    placeholder="Yêu cầu đặc biệt (nếu có)..."
                    rows={4}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="submit-btn btn btn-primary"
                disabled={submitting || !bookingData.check_in || !bookingData.check_out}
              >
                {submitting ? 'Đang xử lý...' : 'Tiếp tục thanh toán'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="order-summary">
            <div className="summary-card">
              <h3>Thông tin đặt phòng</h3>
              
              <div className="homestay-info">
                <div className="homestay-image">
                  <img 
                    src={homestay.primary_image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'} 
                    alt={homestay.name}
                  />
                </div>
                <div className="homestay-details">
                  <h4>{homestay.name}</h4>
                  <p className="location">{homestay.address}, {homestay.city}</p>
                </div>
              </div>

              <div className="price-details">
                <div className="price-row">
                  <span>{homestay.price_per_night.toLocaleString()} VND × {nights} đêm</span>
                  <span>{total.toLocaleString()} VND</span>
                </div>
                
                {bookingData.check_in && bookingData.check_out && (
                  <>
                    <div className="price-row">
                      <span>Phí dịch vụ</span>
                      <span>Miễn phí</span>
                    </div>
                    <div className="price-row total">
                      <strong>Tổng cộng</strong>
                      <strong>{total.toLocaleString()} VND</strong>
                    </div>
                  </>
                )}
              </div>

              <div className="booking-dates">
                <div className="date-info">
                  <strong>Nhận phòng:</strong>
                  <span>{bookingData.check_in ? new Date(bookingData.check_in).toLocaleDateString('vi-VN') : '--/--/----'}</span>
                </div>
                <div className="date-info">
                  <strong>Trả phòng:</strong>
                  <span>{bookingData.check_out ? new Date(bookingData.check_out).toLocaleDateString('vi-VN') : '--/--/----'}</span>
                </div>
                <div className="date-info">
                  <strong>Số khách:</strong>
                  <span>{bookingData.guests}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Methods Modal */}
        {renderPaymentMethods()}
      </div>
    </div>
  );
};

export default BookingPage;