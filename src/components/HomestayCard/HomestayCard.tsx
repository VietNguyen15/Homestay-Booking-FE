import React, { useState, SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaStar, FaHeart, FaMapMarkerAlt } from 'react-icons/fa';
import { apiService } from '../../services/api';
import './HomestayCard.css';

interface Homestay {
  id: string | number;
  name: string;
  location: string;
  price_per_night: number;
  rating_avg: number;
  review_count: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  primary_image?: string;
  is_featured?: boolean;
  is_favorite?: boolean;
  amenities?: string[];
}

interface HomestayCardProps {
  homestay: Homestay;
}

const HomestayCard: React.FC<HomestayCardProps> = ({ homestay }) => {
  const [isFavorite, setIsFavorite] = useState<boolean>(homestay.is_favorite || false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const toggleFavorite = async (e: SyntheticEvent) => {
  e.preventDefault();
  e.stopPropagation();

  if (!apiService.isAuthenticated()) {
    localStorage.setItem('intendedPath', window.location.pathname);
    navigate('/login');
    return;
  }

  setIsLoading(true);
  try {
    const response = await apiService.toggleFavorite(homestay.id);
    if (response.success) {
      setIsFavorite(response.data.is_favorite);
    }
  } catch (error: any) {
    console.error('Toggle favorite failed:', error);
    
    if (error.message.includes('unauthorized') || error.message.includes('token')) {
      apiService.removeToken();
      localStorage.removeItem('user');
      localStorage.setItem('intendedPath', window.location.pathname);
      navigate('/login');
    } else {
      alert(error.message || 'Có lỗi xảy ra khi thêm vào yêu thích');
    }
  } finally {
    setIsLoading(false);
  }
};

  const handleImageError = (e: SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400';
  };

  const getImageUrl = () => {
    return homestay.primary_image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400';
  };

  return (
    <Link to={`/homestay/${homestay.id}`} className="homestay-card">
      <div className="card-image">
        <img 
          src={getImageUrl()} 
          alt={homestay.name}
          onError={handleImageError}
        />
        <button 
          className={`favorite-btn ${isFavorite ? 'favorited' : ''} ${isLoading ? 'loading' : ''}`}
          onClick={toggleFavorite}
          disabled={isLoading}
        >
          <FaHeart />
        </button>
        {homestay.is_featured && (
          <div className="featured-badge">Nổi bật</div>
        )}
      </div>
      
      <div className="card-content">
        <div className="card-header">
          <h3 className="card-title">{homestay.name}</h3>
          <div className="rating">
            <FaStar className="star-icon" />
            <span className="rating-value">{homestay.rating_avg || 0}</span>
            <span className="review-count">({homestay.review_count})</span>
          </div>
        </div>
        
        <div className="card-location">
          <FaMapMarkerAlt className="location-icon" />
          <span>{homestay.location}</span>
        </div>
        
        <div className="card-details">
          <span>{homestay.max_guests} khách</span>
          <span>•</span>
          <span>{homestay.bedrooms} phòng ngủ</span>
          <span>•</span>
          <span>{homestay.bathrooms} phòng tắm</span>
        </div>
        
        {homestay.amenities && homestay.amenities.length > 0 && (
          <div className="card-amenities">
            {homestay.amenities.slice(0, 3).map((amenity, index) => (
              <span key={index} className="amenity-tag">{amenity}</span>
            ))}
            {homestay.amenities.length > 3 && (
              <span className="amenity-more">+{homestay.amenities.length - 3} more</span>
            )}
          </div>
        )}
        
        <div className="card-footer">
          <div className="price-section">
            <span className="price">{homestay.price_per_night.toLocaleString()} VND</span>
            <span className="price-period">/ đêm</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HomestayCard;