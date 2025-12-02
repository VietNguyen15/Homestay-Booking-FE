import React, { useState, ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaPhone,
  FaCheck,
} from 'react-icons/fa';
import { apiService } from '../../services/api';
import './Register.css';

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

interface PasswordStrength {
  strength: number; // 0–4
  text: string;
}

const Register: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const navigate = useNavigate();

  const handleChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError(''); // Clear error when user types
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp!');
      return;
    }

    if (!formData.agreeToTerms) {
      setError('Vui lòng đồng ý với điều khoản sử dụng!');
      return;
    }

    setLoading(true);

    try {
      // Tạo username từ email (loại bỏ phần @...)
      const username = formData.email.split('@')[0];

      const response = await apiService.register({
        username: username,
        email: formData.email,
        password: formData.password,
        full_name: formData.fullName,
        phone: formData.phone
      });

      if (response.success) {
        apiService.setToken(response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Trigger storage event để update header
        window.dispatchEvent(new Event('storage'));
        
        alert('Đăng ký thành công!');
        navigate('/');
      }
    } catch (error: any) {
      console.error('Registration failed:', error);
      setError(error.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = (): PasswordStrength => {
    const { password } = formData;

    if (password.length === 0) return { strength: 0, text: '' };
    if (password.length < 6) return { strength: 1, text: 'Yếu' };
    if (password.length < 8) return { strength: 2, text: 'Trung bình' };
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password))
      return { strength: 3, text: 'Khá' };

    return { strength: 4, text: 'Mạnh' };
  };

  const { strength, text } = passwordStrength();

  return (
    <div className="register-page">
      <div className="container">
        <div className="register-container">
          {/* Form Card */}
          <div className="register-card">
            <div className="register-header">
              <h1>Tạo tài khoản</h1>
              <p>Đăng ký để bắt đầu trải nghiệm những homestay tuyệt vời</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="register-form">
              {/* Full Name */}
              <div className="input-group">
                <div className="input-icon">
                  <FaUser />
                </div>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Họ và tên"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  disabled={loading}
                />
              </div>

              {/* Email */}
              <div className="input-group">
                <div className="input-icon">
                  <FaEnvelope />
                </div>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  disabled={loading}
                />
              </div>

              {/* Phone */}
              <div className="input-group">
                <div className="input-icon">
                  <FaPhone />
                </div>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Số điện thoại"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  autoComplete="tel"
                  disabled={loading}
                />
              </div>

              {/* Password */}
              <div className="input-group">
                <div className="input-icon">
                  <FaLock />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Mật khẩu"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={loading}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Password Strength Meter */}
              {formData.password.length > 0 && (
                <div className="password-strength">
                  <div className="strength-meter">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`strength-bar ${strength >= level ? 'active' : ''}`}
                        data-strength={level}
                      />
                    ))}
                  </div>
                  <span className={`strength-text strength-${strength}`}>
                    {text}
                  </span>
                </div>
              )}

              {/* Confirm Password */}
              <div className="input-group">
                <div className="input-icon">
                  <FaLock />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Xác nhận mật khẩu"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={loading}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Confirm password mismatch message */}
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <div className="error-message">
                  Mật khẩu xác nhận không khớp
                </div>
              )}

              {/* Terms agreement */}
              <div className="form-options">
                <label className="checkbox">
                  <input
                    type="checkbox"
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                  <span>
                    Tôi đồng ý với{' '}
                    <Link to="/terms" className="link">
                      Điều khoản sử dụng
                    </Link>{' '}
                    và{' '}
                    <Link to="/privacy" className="link">
                      Chính sách bảo mật
                    </Link>
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="register-btn btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
              </button>
            </form>

            <div className="register-footer">
              <p>
                Đã có tài khoản?{' '}
                <Link to="/login" className="link">
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </div>

          {/* Hero / Benefits Section */}
          <div className="register-hero">
            <div className="hero-content">
              <div className="benefits">
                <h2>Tại sao nên đăng ký?</h2>
                <div className="benefit-item">
                  <FaCheck className="benefit-icon" />
                  <span>Đặt phòng nhanh chóng</span>
                </div>
                <div className="benefit-item">
                  <FaCheck className="benefit-icon" />
                  <span>Lưu danh sách yêu thích</span>
                </div>
                <div className="benefit-item">
                  <FaCheck className="benefit-icon" />
                  <span>Nhận ưu đãi đặc biệt</span>
                </div>
                <div className="benefit-item">
                  <FaCheck className="benefit-icon" />
                  <span>Quản lý đặt phòng dễ dàng</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;