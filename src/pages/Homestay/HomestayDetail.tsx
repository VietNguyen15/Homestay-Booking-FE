import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaHeart, FaMapMarkerAlt, FaShare, FaBed, FaBath, FaUserFriends, FaWifi, FaSwimmingPool, FaCar, FaUtensils, FaTv, FaWind, FaPaw } from 'react-icons/fa';
import { apiService } from '../../services/api';
import '../../styles/HomestayDetail.css';

interface BookingData {
  checkIn: string;
  checkOut: string;
  guests: number;
  specialRequests: string;
}

interface Amenity {
  id: number;
  name: string;
  icon: string;
}

interface Review {
  id: number;
  user: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
}

interface Homestay {
  id: number;
  name: string;
  location: string;
  price_per_night: number;
  rating_avg: number;
  review_count: number;
  host_name: string;
  host_avatar: string;
  description: string;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: Amenity[];
  images: { image_url: string; is_primary: boolean }[];
  is_favorite?: boolean;
}

const HomestayDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [homestay, setHomestay] = useState<Homestay | null>(null);
  const [bookingData, setBookingData] = useState<BookingData>({
    checkIn: '',
    checkOut: '',
    guests: 1,
    specialRequests: ''
  });

  useEffect(() => {
    const fetchHomestayDetail = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const response = await apiService.getHomestayDetail(id);
        if (response.success) {
          setHomestay(response.data.homestay);
          setIsFavorite(response.data.homestay.is_favorite || false);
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

  const handleBooking = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  
  if (!apiService.isAuthenticated()) {
    alert('Vui lòng đăng nhập để đặt phòng');
    navigate('/login');
    return;
  }

  if (!bookingData.checkIn || !bookingData.checkOut) {
    alert('Vui lòng chọn ngày nhận phòng và trả phòng');
    return;
  }

  if (!homestay) return;

  try {
    const bookingPayload = {
      homestay_id: homestay.id,
      check_in: bookingData.checkIn,
      check_out: bookingData.checkOut,
      guests: bookingData.guests,
      special_requests: bookingData.specialRequests || ''
    };

    console.log('📤 Sending booking request:', bookingPayload);

    const response = await apiService.createBooking(bookingPayload);

    if (response.success) {
      console.log('✅ Booking successful:', response.data);
      alert('Đặt phòng thành công!');
      navigate(`/booking-confirmation/${response.data.booking.id}`);
    } else {
      alert(response.message || 'Đặt phòng thất bại');
    }
  } catch (error: any) {
    console.error('❌ Booking failed:', error);
    alert(error.message || 'Có lỗi xảy ra khi đặt phòng');
  }
};

const toggleFavorite = async () => {
  if (!id) return;

  if (!apiService.isAuthenticated()) {
    alert('Vui lòng đăng nhập để thêm vào yêu thích');
    navigate('/login');
    return;
  }

  try {
    const response = await apiService.toggleFavorite(id);
    if (response.success) {
      setIsFavorite(response.data.is_favorite);
    }
  } catch (error: any) {
    console.error('Toggle favorite failed:', error);
    alert(error.message || 'Có lỗi xảy ra');
  }
};

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  const { name, value } = e.target;
  setBookingData(prev => ({
    ...prev,
    [name]: name === 'guests' ? parseInt(value) : value
  }));
};

  const calculateTotal = (): number => {
    if (!bookingData.checkIn || !bookingData.checkOut || !homestay) return 0;
    
    const checkInDate = new Date(bookingData.checkIn);
    const checkOutDate = new Date(bookingData.checkOut);
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    
    return homestay.price_per_night * nights;
  };

  const getAmenityIcon = (amenityName: string) => {
    const iconMap: { [key: string]: React.ReactNode } = {
      'Wifi': <FaWifi />,
      'Hồ bơi': <FaSwimmingPool />,
      'Bãi đỗ xe': <FaCar />,
      'Bếp': <FaUtensils />,
      'Máy lạnh': <FaWind />,
      'TV': <FaTv />,
      'Thú cưng': <FaPaw />
    };
    
    return iconMap[amenityName] || <FaWifi />;
  };

  if (loading) {
    return (
      <div className="homestay-detail loading">
        <div className="container">
          <div className="loading-content">
            <div className="skeleton-image"></div>
            <div className="skeleton-details">
              <div className="skeleton-line long"></div>
              <div className="skeleton-line medium"></div>
              <div className="skeleton-line short"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!homestay) {
    return (
      <div className="homestay-detail not-found">
        <div className="container">
          <div className="not-found-content">
            <h2>Homestay không tồn tại</h2>
            <p>Homestay bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/homestays')}
            >
              Quay lại danh sách homestay
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="homestay-detail">
      <div className="container">
        {/* Image Gallery */}
        <div className="image-gallery">
          <div className="main-image">
            <img 
              src={homestay.images[selectedImage]?.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'} 
              alt={homestay.name}
            />
          </div>
          <div className="thumbnail-images">
            {homestay.images.map((image, index) => (
              <button
                key={index}
                className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                onClick={() => setSelectedImage(index)}
              >
                <img src={image.image_url} alt={`${homestay.name} ${index + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="detail-content">
          {/* Main Content */}
          <div className="main-content">
            {/* Header */}
            <div className="detail-header">
              <div>
                <h1 className="homestay-title">{homestay.name}</h1>
                <div className="location">
                  <FaMapMarkerAlt />
                  <span>{homestay.location}</span>
                </div>
              </div>
              <div className="header-actions">
                <button 
                  className={`icon-btn ${isFavorite ? 'favorited' : ''}`} 
                  onClick={toggleFavorite}
                >
                  <FaHeart />
                </button>
                <button className="icon-btn">
                  <FaShare />
                </button>
              </div>
            </div>

            {/* Basic Info */}
            <div className="basic-info">
              <div className="rating-info">
                <FaStar className="star" />
                <span className="rating">{homestay.rating_avg || 0}</span>
                <span className="reviews">({homestay.review_count} đánh giá)</span>
              </div>
              <div className="detail-stats">
                <span>{homestay.max_guests} khách</span>
                <span>•</span>
                <span>{homestay.bedrooms} phòng ngủ</span>
                <span>•</span>
                <span>{homestay.bathrooms} phòng tắm</span>
              </div>
            </div>

            {/* Host Info */}
            <div className="host-section">
              <div className="host-info">
                <img 
                  src={homestay.host_avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100'} 
                  alt="Host" 
                  className="host-avatar"
                />
                <div className="host-details">
                  <h4>Chủ nhà: {homestay.host_name}</h4>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="description-section">
              <h3>Mô tả</h3>
              <div className="description-content">
                {homestay.description ? (
                  homestay.description.split('\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))
                ) : (
                  <p>Chưa có mô tả cho homestay này.</p>
                )}
              </div>
            </div>

            {/* Amenities */}
            {homestay.amenities && homestay.amenities.length > 0 && (
              <div className="amenities-section">
                <h3>Tiện nghi</h3>
                <div className="amenities-grid">
                  {homestay.amenities.map((amenity, index) => (
                    <div key={index} className="amenity-item">
                      <div className="amenity-icon">
                        {getAmenityIcon(amenity.name)}
                      </div>
                      <span>{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="booking-sidebar">
            <div className="booking-card">
              <div className="price-section">
                <span className="price">{homestay.price_per_night.toLocaleString()} VND</span>
                <span className="period">/ đêm</span>
              </div>
              
              <form onSubmit={handleBooking} className="booking-form">
                <div className="date-inputs">
                  <div className="input-group">
                    <label>NHẬN PHÒNG</label>
                    <input
                      type="date"
                      name="checkIn"
                      value={bookingData.checkIn}
                      onChange={handleInputChange}
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="input-group">
                    <label>TRẢ PHÒNG</label>
                    <input
                      type="date"
                      name="checkOut"
                      value={bookingData.checkOut}
                      onChange={handleInputChange}
                      required
                      min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
                
                <div className="input-group">
                  <label>KHÁCH</label>
                  <select
                    name="guests"
                    value={bookingData.guests}
                    onChange={handleInputChange}
                  >
                    {[...Array(homestay.max_guests)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} khách
                      </option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
  <label>YÊU CẦU ĐẶC BIỆT</label>
  <textarea
    name="specialRequests" // ĐỔI TÊN
    value={bookingData.specialRequests}
    onChange={handleInputChange}
    placeholder="Yêu cầu đặc biệt (nếu có)..."
    rows={3}
  />
</div>

                <button type="submit" className="book-btn btn btn-primary">
                  Đặt phòng
                </button>

                {bookingData.checkIn && bookingData.checkOut && (
                  <div className="price-breakdown">
                    <div className="price-row">
                      <span>{homestay.price_per_night.toLocaleString()} VND x {Math.ceil((new Date(bookingData.checkOut).getTime() - new Date(bookingData.checkIn).getTime()) / (1000 * 60 * 60 * 24))} đêm</span>
                      <span>{calculateTotal().toLocaleString()} VND</span>
                    </div>
                    <div className="price-row total">
                      <span>Tổng</span>
                      <span>{calculateTotal().toLocaleString()} VND</span>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomestayDetail;