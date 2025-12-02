import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import HomestayCard from '../../components/HomestayCard/HomestayCard';
import FilterSidebar from '../../components/FilterSideBar/FilterSidebar';
import { FaFilter, FaTimes, FaSort, FaSearch } from 'react-icons/fa';
import { apiService } from '../../services/api';
import '../../styles/HomestayList.css';

interface Homestay {
  id: number;
  name: string;
  location: string; // Thực tế là address từ database
  price_per_night: number;
  rating_avg: number;
  review_count: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string[]; // Sẽ cần fetch riêng hoặc join thêm
  primary_image: string;
  is_featured?: boolean;
  is_favorite?: boolean;
  category_name?: string;
  host_name?: string;
}

interface Filters {
  priceRange: [number, number];
  guests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
  category: string;
}

const HomestayList: React.FC = () => {
  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState<string>('popular');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<Filters>({
    priceRange: [0, 5000000],
    guests: 1,
    bedrooms: 0,
    bathrooms: 0,
    amenities: [],
    category: ''
  });
  const [pagination, setPagination] = useState({
    current: 1,
    total: 1,
    totalRecords: 0
  });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomestays = async () => {
      setLoading(true);
      try {
        const location = searchParams.get('location');
        
        const apiFilters: any = {
          city: location,
          guests: filters.guests,
          min_price: filters.priceRange[0],
          max_price: filters.priceRange[1],
          category: filters.category,
          page: pagination.current,
          limit: 12
        };

        // Remove empty filters
        Object.keys(apiFilters).forEach(key => {
          if (apiFilters[key] === '' || apiFilters[key] === null || apiFilters[key] === undefined) {
            delete apiFilters[key];
          }
        });

        const response = await apiService.getHomestays(apiFilters);
        
        if (response.success) {
          setHomestays(response.data.homestays);
          if (response.data.pagination) {
            setPagination(response.data.pagination);
          }
        }
      } catch (error) {
        console.error('Fetch homestays failed:', error);
        alert('Lỗi khi tải danh sách homestay');
      } finally {
        setLoading(false);
      }
    };

    fetchHomestays();
  }, [searchParams, filters, pagination.current]);

  const handleFilterChange = (newFilters: Filters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, current: 1 })); // Reset to page 1 when filters change
  };

  const handleSortChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
    // Note: Sorting should ideally be done on backend, but we'll handle it client-side for now
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ location: searchQuery });
      setPagination(prev => ({ ...prev, current: 1 }));
    }
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleLoadMore = () => {
    if (pagination.current < pagination.total) {
      setPagination(prev => ({ ...prev, current: prev.current + 1 }));
    }
  };

  // Client-side sorting (temporary solution)
  const sortedHomestays = [...homestays].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price_per_night - b.price_per_night;
      case 'price-high':
        return b.price_per_night - a.price_per_night;
      case 'rating':
        return (b.rating_avg || 0) - (a.rating_avg || 0);
      case 'popular':
      default:
        return (b.review_count || 0) - (a.review_count || 0);
    }
  });

  const searchLocation = searchParams.get('location');

  return (
    <div className="homestay-list-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title">
              {searchLocation ? `Homestay tại ${searchLocation}` : 'Tất cả homestay'}
            </h1>
            <p className="page-subtitle">
              {pagination.totalRecords} homestay được tìm thấy
              {searchLocation && ` • Tìm kiếm: "${searchLocation}"`}
            </p>
          </div>
          
          <div className="header-actions">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Tìm thành phố, địa điểm..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
                <button type="submit" className="search-btn">
                  <FaSearch />
                </button>
              </div>
            </form>

            {/* Sort Dropdown */}
            <div className="sort-dropdown">
              <FaSort className="sort-icon" />
              <select value={sortBy} onChange={handleSortChange}>
                <option value="popular">Phổ biến nhất</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="price-low">Giá: Thấp đến cao</option>
                <option value="price-high">Giá: Cao đến thấp</option>
              </select>
            </div>

            {/* Filter Toggle Button */}
            <button 
              className="filter-toggle-btn"
              onClick={() => setShowFilters(prev => !prev)}
            >
              {showFilters ? <FaTimes /> : <FaFilter />}
              Bộ lọc
            </button>
          </div>
        </div>

        <div className="page-content">
          {/* Filter Sidebar */}
          {showFilters && (
            <div className="filter-sidebar-mobile">
              <FilterSidebar 
                filters={filters}
                onFilterChange={handleFilterChange}
                onClose={() => setShowFilters(false)}
              />
            </div>
          )}

          <div className="filter-sidebar-desktop">
            <FilterSidebar 
              filters={filters}
              onFilterChange={handleFilterChange}
            />
          </div>

          {/* Homestay Grid */}
          <div className="homestay-grid-section">
            {loading && homestays.length === 0 ? (
              <div className="loading-grid">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="homestay-card-skeleton">
                    <div className="skeleton-image"></div>
                    <div className="skeleton-content">
                      <div className="skeleton-line short"></div>
                      <div className="skeleton-line medium"></div>
                      <div className="skeleton-line long"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : sortedHomestays.length > 0 ? (
              <>
                <div className="homestay-grid">
                  {sortedHomestays.map(homestay => (
                    <HomestayCard key={homestay.id} homestay={homestay} />
                  ))}
                </div>
                
                {/* Load More */}
                {pagination.current < pagination.total && (
                  <div className="load-more-section">
                    <button 
                      className="btn btn-secondary"
                      onClick={handleLoadMore}
                      disabled={loading}
                    >
                      {loading ? 'Đang tải...' : 'Xem thêm homestay'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="no-results">
                <div className="no-results-content">
                  <h3>Không tìm thấy homestay phù hợp</h3>
                  <p>Hãy thử điều chỉnh bộ lọc hoặc tìm kiếm với từ khóa khác</p>
                  <div className="no-results-actions">
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        setFilters({
                          priceRange: [0, 5000000],
                          guests: 1,
                          bedrooms: 0,
                          bathrooms: 0,
                          amenities: [],
                          category: ''
                        });
                        setSearchQuery('');
                        setSearchParams({});
                      }}
                    >
                      Đặt lại bộ lọc
                    </button>
                    <Link to="/" className="btn btn-secondary">
                      Về trang chủ
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomestayList;