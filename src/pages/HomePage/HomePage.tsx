import React, { useState, FormEvent, ChangeEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaStar, FaUmbrellaBeach, FaMountain, FaCity, FaTree } from 'react-icons/fa';
import { apiService } from '../../services/api';
import '../../styles/HomePage.css';

interface SearchData {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

interface Category {
  icon: React.ReactNode;
  name: string;
  count: string;
}

interface FeaturedHomestay {
  id: number;
  name: string;
  location: string;
  price_per_night: number;
  rating_avg: number;
  review_count: number;
  primary_image: string;
}

const HomePage: React.FC = () => {
  const [searchData, setSearchData] = useState<SearchData>({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 1
  });
  const [featuredHomestays, setFeaturedHomestays] = useState<FeaturedHomestay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedHomestays = async () => {
      try {
        const response = await apiService.getHomestays({ 
          limit: 3,
          // You might want to add a featured filter to your API
        });
        
        if (response.success) {
          setFeaturedHomestays(response.data.homestays.slice(0, 3));
        }
      } catch (error) {
        console.error('Fetch featured homestays failed:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedHomestays();
  }, []);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const queryParams = new URLSearchParams({
      location: searchData.location,
      guests: searchData.guests.toString()
    }).toString();
    navigate(`/homestays?${queryParams}`);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSearchData(prev => ({ ...prev, [name]: value }));
  };

  const categories: Category[] = [
    { icon: <FaUmbrellaBeach />, name: 'Biển', count: '123 homestay' },
    { icon: <FaMountain />, name: 'Núi', count: '89 homestay' },
    { icon: <FaCity />, name: 'Thành phố', count: '156 homestay' },
    { icon: <FaTree />, name: 'Nông thôn', count: '67 homestay' }
  ];

  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay">
            <div className="container">
              <div className="hero-content">
                <h1 className="hero-title">
                  Tìm homestay tuyệt vời cho kỳ nghỉ của bạn
                </h1>
                <p className="hero-subtitle">
                  Khám phá những địa điểm độc đáo để ở tại các địa phương trên khắp Việt Nam
                </p>
                
                {/* Search Form */}
                <form onSubmit={handleSearch} className="hero-search-form">
                  <div className="search-fields">
                    <div className="form-group">
                      <label>Địa điểm</label>
                      <input
                        type="text"
                        name="location"
                        placeholder="Bạn muốn đi đâu?"
                        value={searchData.location}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Nhận phòng</label>
                      <input
                        type="date"
                        name="checkIn"
                        value={searchData.checkIn}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Trả phòng</label>
                      <input
                        type="date"
                        name="checkOut"
                        value={searchData.checkOut}
                        onChange={handleInputChange}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Khách</label>
                      <select
                        name="guests"
                        value={searchData.guests}
                        onChange={handleInputChange}
                      >
                        {[1,2,3,4,5,6].map(num => (
                          <option key={num} value={num}>{num} khách</option>
                        ))}
                      </select>
                    </div>
                    
                    <button type="submit" className="search-submit-btn">
                      <FaSearch />
                      Tìm kiếm
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Khám phá theo loại</h2>
          <div className="categories-grid">
            {categories.map((category, index) => (
              <div key={index} className="category-card">
                <div className="category-icon">
                  {category.icon}
                </div>
                <div className="category-info">
                  <h3>{category.name}</h3>
                  <p>{category.count}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Homestays */}
      <section className="featured-section">
        <div className="container">
          <h2 className="section-title">Homestay nổi bật</h2>
          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3].map(i => (
                <div key={i} className="featured-card skeleton">
                  <div className="skeleton-image"></div>
                  <div className="skeleton-content">
                    <div className="skeleton-line short"></div>
                    <div className="skeleton-line medium"></div>
                    <div className="skeleton-line long"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="featured-grid">
                {featuredHomestays.map(homestay => (
                  <div key={homestay.id} className="featured-card">
                    <div className="featured-image">
                      <img src={homestay.primary_image} alt={homestay.name} />
                      <button className="favorite-btn">❤</button>
                    </div>
                    <div className="featured-content">
                      <h3>{homestay.name}</h3>
                      <p className="location">{homestay.location}</p>
                      <div className="rating">
                        <FaStar className="star" />
                        <span>{homestay.rating_avg}</span>
                        <span className="reviews">({homestay.review_count})</span>
                      </div>
                      <p className="price">{homestay.price_per_night.toLocaleString()} VND/đêm</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="section-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => navigate('/homestays')}
                >
                  Xem tất cả homestay
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;