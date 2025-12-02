import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  FaCheckCircle, 
  FaHome, 
  FaCalendar, 
  FaUserFriends, 
  FaCreditCard, 
  FaPrint, 
  FaEnvelope, 
  FaQrcode,
  FaCopy,
  FaWhatsapp
} from 'react-icons/fa';
import { apiService } from '../../services/api';
import './BookingConfirmationPage.css';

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
  host_email: string;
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

interface PaymentInfo {
  require_manual_transfer?: boolean;
  qr_image_url?: string;
  manual_transfer?: any;
  bank_info: {
    bank_name: string;
    account_number: string;
    account_holder: string;
    amount: number;
    description: string;
  };
  host_payment_method: PaymentMethod;
}

const BookingConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [copiedField, setCopiedField] = useState<string>('');
  const [qrSupported, setQrSupported] = useState<boolean>(true);



  // Lấy payment info từ navigation state hoặc generate mới
  useEffect(() => {
    if (location.state?.paymentInfo) {
      setPaymentInfo(location.state.paymentInfo);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchBookingDetail = async () => {
      if (!id) {
        setError('Booking ID không hợp lệ');
        setLoading(false);
        return;
      }

      try {
        // Sử dụng API lấy booking detail thay vì filter từ list
        const response = await apiService.getBookingDetail(parseInt(id));
        
        if (response.success) {
          setBooking(response.data.booking);
          
          // Nếu chưa có payment info, tự động tạo
          if (!paymentInfo && response.data.booking.payment_status === 'pending') {
            await generatePaymentInfo(parseInt(id));
          }
        } else {
          setError('Lỗi khi tải thông tin booking');
        }
      } catch (error: any) {
        console.error('Fetch booking failed:', error);
        setError('Lỗi khi tải thông tin booking');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetail();
  }, [id, paymentInfo]);

  

  const generatePaymentInfo = async (bookingId: number) => {
    try {
      const response = await apiService.generateVietQRCode(bookingId);
      if (response.success) {
        setPaymentInfo(response.data);
      } else {
        console.error('Generate payment info failed:', response.message);
      }
    } catch (error) {
      console.error('Generate payment info failed:', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const shareViaWhatsApp = () => {
    if (!paymentInfo) return;
    
    const message = `Thông tin thanh toán homestay:\n` +
      `Ngân hàng: ${paymentInfo.bank_info.bank_name}\n` +
      `Số tài khoản: ${paymentInfo.bank_info.account_number}\n` +
      `Chủ tài khoản: ${paymentInfo.bank_info.account_holder}\n` +
      `Số tiền: ${paymentInfo.bank_info.amount.toLocaleString()} VND\n` +
      `Nội dung: ${paymentInfo.bank_info.description}`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const calculateNights = (): number => {
    if (!booking) return 0;
    const checkIn = new Date(booking.check_in);
    const checkOut = new Date(booking.check_out);
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Hiển thị thông tin thanh toán
  const renderPaymentSection = () => {
  if (!paymentInfo || !booking) return null;

  // Trường hợp ngân hàng không hỗ trợ QR tự động (backend trả require_manual_transfer = true)
  if (paymentInfo.require_manual_transfer) {
    const manual = paymentInfo.manual_transfer;
    return (
      <div className="confirmation-card payment-info manual-transfer">
        <div className="payment-header">
          <h2><FaCreditCard /> Thanh Toán Thủ Công</h2>
          <div className="payment-status status-pending">⏳ Chờ thanh toán</div>
        </div>
        <div className="manual-notice">
          <p>Ngân hàng <strong>{manual.bank_name}</strong> chưa hỗ trợ quét QR tự động.</p>
          <p>Vui lòng chuyển khoản thủ công theo thông tin bên dưới:</p>
        </div>
        <div className="bank-details">
          <div className="detail-row">
            <strong>Ngân hàng:</strong> <span>{manual.bank_name}</span>
          </div>
          <div className="detail-row">
            <strong>Số tài khoản:</strong>
            <div className="copy-field">
              <span>{manual.account_number}</span>
              <button onClick={() => copyToClipboard(manual.account_number, 'account')}>
                <FaCopy /> {copiedField === 'account' ? 'Đã copy!' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="detail-row">
            <strong>Chủ tài khoản:</strong> <span>{manual.account_holder}</span>
          </div>
          <div className="detail-row">
            <strong>Số tiền:</strong> <span className="amount">{manual.amount.toLocaleString()} VND</span>
          </div>
          <div className="detail-row">
            <strong>Nội dung:</strong>
            <div className="copy-field">
              <span>{manual.description}</span>
              <button onClick={() => copyToClipboard(manual.description, 'desc')}>
                <FaCopy /> {copiedField === 'desc' ? 'Đã copy!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Trường hợp hỗ trợ QR tự động (bình thường)
  return (
    <div className="confirmation-card payment-info">
      <div className="payment-header">
        <h2><FaQrcode /> Thông Tin Thanh Toán</h2>
        <div className={`payment-status status-${booking.payment_status}`}>
          {booking.payment_status === 'paid' && '✅ Đã thanh toán'}
          {booking.payment_status === 'pending' && '⏳ Chờ thanh toán'}
          {booking.payment_status === 'pending_verification' && '🔍 Chờ xác nhận'}
        </div>
      </div>

      <div className="payment-details">
        {/* QR Code - ƯU TIÊN HIỂN THỊ TRƯỚC */}
        {paymentInfo.qr_image_url && (
          <div className="qr-code-section top">
            <h4>Quét QR để thanh toán nhanh</h4>
            <div className="qr-code-container">
              <img src={paymentInfo.qr_image_url} alt="VietQR" className="qr-code" />
            </div>
            <p className="qr-note">Dùng app ngân hàng (MB, Vietcombank, BIDV, TPBank, Cake, Timo...) quét là tự động điền đầy đủ</p>
          </div>
        )}

        {/* Thông tin chuyển khoản */}
        <div className="bank-info">
          <h3>Hoặc chuyển khoản thủ công</h3>
          <div className="bank-details">
            <div className="detail-row"><strong>Ngân hàng:</strong> <span>{paymentInfo.bank_info.bank_name}</span></div>
            <div className="detail-row">
              <strong>Số tài khoản:</strong>
              <div className="copy-field">
                <span>{paymentInfo.bank_info.account_number}</span>
                <button onClick={() => copyToClipboard(paymentInfo.bank_info.account_number, 'account')}>
                  <FaCopy /> {copiedField === 'account' ? 'Đã copy!' : 'Copy'}
                </button>
              </div>
            </div>
            <div className="detail-row">
              <strong>Chủ tài khoản:</strong> <span>{paymentInfo.bank_info.account_holder}</span>
            </div>
            <div className="detail-row">
              <strong>Số tiền:</strong> <span className="amount">{paymentInfo.bank_info.amount.toLocaleString()} VND</span>
            </div>
            <div className="detail-row">
              <strong>Nội dung CK:</strong>
              <div className="copy-field">
                <span>{paymentInfo.bank_info.description}</span>
                <button onClick={() => copyToClipboard(paymentInfo.bank_info.description, 'desc')}>
                  <FaCopy /> {copiedField === 'desc' ? 'Đã copy!' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="share-actions">
            <button className="btn btn-whatsapp" onClick={shareViaWhatsApp}>
              <FaWhatsapp /> Chia sẻ qua WhatsApp
            </button>
          </div>
        </div>
      </div>

      {booking.payment_status === 'pending' && (
        <div className="payment-actions">
          <button className="btn btn-success" onClick={() => navigate(`/payment-confirmation/${booking.id}`)}>
            <FaCheckCircle /> Tôi đã chuyển khoản xong
          </button>
        </div>
      )}
    </div>
  );
};

  if (loading) {
    return (
      <div className="booking-confirmation-page loading">
        <div className="container">
          <div className="loading-content">
            <div className="skeleton-header"></div>
            <div className="skeleton-details"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="booking-confirmation-page error">
        <div className="container">
          <div className="error-content">
            <div className="error-icon">❌</div>
            <h2>Không thể tải thông tin booking</h2>
            <p>{error || 'Booking không tồn tại'}</p>
            <div className="error-actions">
              <Link to="/profile" className="btn btn-primary">
                Quay lại trang cá nhân
              </Link>
              <Link to="/homestays" className="btn btn-secondary">
                Tìm homestay khác
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const nights = calculateNights();

  return (
    <div className="booking-confirmation-page">
      <div className="container">
        {/* Success Header */}
        <div className="confirmation-header">
          <div className="success-icon">
            <FaCheckCircle />
          </div>
          <h1>
            {booking.payment_status === 'paid' ? 'Thanh Toán Thành Công!' : 'Đặt Phòng Thành Công!'}
          </h1>
          <p className="success-message">
            {booking.payment_status === 'paid' 
              ? 'Cảm ơn bạn đã thanh toán. Booking đã được xác nhận!' 
              : 'Cảm ơn bạn đã đặt phòng. Vui lòng hoàn tất thanh toán để xác nhận booking.'}
          </p>
          <div className="booking-code">
            Mã Booking: <strong>{booking.booking_code}</strong>
          </div>
        </div>

        <div className="confirmation-content">
          {/* Phần thanh toán */}
          {booking.payment_status !== 'paid' && renderPaymentSection()}

          {/* Booking Summary */}
          <div className="confirmation-card">
            <h2>
              <FaHome />
              Thông Tin Đặt Phòng
            </h2>
            
            <div className="booking-details">
              <div className="detail-section">
                <h3>Homestay</h3>
                <div className="homestay-info">
                  <img 
                    src={booking.homestay_image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'} 
                    alt={booking.homestay_name}
                    className="homestay-image"
                  />
                  <div className="homestay-details">
                    <h4>{booking.homestay_name}</h4>
                    <p>{booking.homestay_address}, {booking.homestay_city}</p>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>
                  <FaCalendar />
                  Thời Gian Lưu Trú
                </h3>
                <div className="date-info">
                  <div className="date-item">
                    <strong>Nhận phòng:</strong>
                    <span>{formatDate(booking.check_in)}</span>
                  </div>
                  <div className="date-item">
                    <strong>Trả phòng:</strong>
                    <span>{formatDate(booking.check_out)}</span>
                  </div>
                  <div className="date-item">
                    <strong>Số đêm:</strong>
                    <span>{nights} đêm</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>
                  <FaUserFriends />
                  Thông Tin Khách
                </h3>
                <div className="guest-info">
                  <div className="guest-item">
                    <strong>Số khách:</strong>
                    <span>{booking.guests} người</span>
                  </div>
                </div>
              </div>

              {booking.special_requests && (
                <div className="detail-section">
                  <h3>Yêu Cầu Đặc Biệt</h3>
                  <p className="special-requests">{booking.special_requests}</p>
                </div>
              )}

              <div className="detail-section">
                <h3>
                  <FaCreditCard />
                  Thanh Toán
                </h3>
                <div className="payment-summary">
                  <div className="price-row">
                    <span>Tổng tiền ({nights} đêm):</span>
                    <span className="price">{booking.total_price.toLocaleString()} VND</span>
                  </div>
                  <div className="price-row">
                    <span>Trạng thái booking:</span>
                    <span className={`status status-${booking.status}`}>
                      {booking.status === 'pending' && '⏳ Chờ xác nhận'}
                      {booking.status === 'confirmed' && '✅ Đã xác nhận'}
                      {booking.status === 'completed' && '🏁 Đã hoàn thành'}
                      {booking.status === 'cancelled' && '❌ Đã hủy'}
                    </span>
                  </div>
                  <div className="price-row">
                    <span>Trạng thái thanh toán:</span>
                    <span className={`status status-${booking.payment_status}`}>
                      {booking.payment_status === 'paid' && '✅ Đã thanh toán'}
                      {booking.payment_status === 'pending' && '⏳ Chờ thanh toán'}
                      {booking.payment_status === 'pending_verification' && '🔍 Chờ xác nhận'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Host Contact & Next Steps */}
          <div className="sidebar-cards">
            <div className="info-card">
              <h3>Thông Tin Chủ Nhà</h3>
              <div className="host-info">
                <strong>{booking.host_name}</strong>
                {booking.host_phone && (
                  <div className="contact-item">
                    <span>Điện thoại:</span>
                    <strong>{booking.host_phone}</strong>
                  </div>
                )}
                {booking.host_email && (
                  <div className="contact-item">
                    <span>Email:</span>
                    <strong>{booking.host_email}</strong>
                  </div>
                )}
              </div>
            </div>

            <div className="info-card">
              <h3>Bước Tiếp Theo</h3>
              <div className="next-steps">
                <div className="step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <strong>Hoàn tất thanh toán</strong>
                    <p>Chuyển khoản theo hướng dẫn bên trên</p>
                  </div>
                </div>
                <div className="step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <strong>Chờ xác nhận</strong>
                    <p>Chủ nhà sẽ xác nhận sau khi nhận được thanh toán</p>
                  </div>
                </div>
                <div className="step">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <strong>Nhận phòng</strong>
                    <p>Đến homestay đúng ngày đã đặt</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="action-card">
              <h3>Thao Tác</h3>
              <div className="action-buttons">
                <button onClick={handlePrint} className="btn btn-secondary">
                  <FaPrint />
                  In Xác Nhận
                </button>
                <Link to="/profile?tab=bookings" className="btn btn-primary">
                  <FaEnvelope />
                  Xem Tất Cả Booking
                </Link>
                <Link to="/homestays" className="btn btn-outline">
                  <FaHome />
                  Đặt Thêm Homestay
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div className="important-notes">
          <h3>📌 Lưu Ý Quan Trọng</h3>
          <ul>
            {booking.payment_status !== 'paid' && (
              <li>💳 <strong>Vui lòng hoàn tất thanh toán trong vòng 24 giờ</strong></li>
            )}
            <li>✅ Booking sẽ được xác nhận sau khi thanh toán thành công</li>
            <li>✅ Vui lòng mang theo CMND/CCCD khi nhận phòng</li>
            <li>✅ Giữ gìn vệ sinh và tài sản homestay</li>
            <li>✅ Tuân thủ nội quy của chủ nhà</li>
            <li>⏰ Check-in sau 14:00, Check-out trước 12:00</li>
            <li>📞 Liên hệ chủ nhà nếu có thay đổi lịch trình</li>
            {booking.payment_status !== 'paid' && (
              <li>⚠️ Booking sẽ tự động hủy nếu không thanh toán sau 24 giờ</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;