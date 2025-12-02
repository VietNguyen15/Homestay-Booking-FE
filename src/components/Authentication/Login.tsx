import React, { useState, ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaFacebook, FaGoogle } from 'react-icons/fa';
import { apiService } from '../../services/api';
import { authService } from '../../services/authService';
import './Login.css';

interface FormData {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const navigate = useNavigate();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    const result = await authService.login(
      { email: formData.email, password: formData.password },
      navigate
    );

    // Kiểm tra result trước khi truy cập
    if (!result || !result.success) {
      setError(result?.message || 'Đăng nhập thất bại');
    }
    // Nếu thành công, authService đã redirect
  } catch (error: any) {
    console.error('Login failed:', error);
    setError('Đăng nhập thất bại. Vui lòng thử lại.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="login-page">
      <div className="container">
        <div className="login-container">
          <div className="login-card">
            <div className="login-header">
              <h1>Đăng nhập</h1>
              <p>Chào mừng trở lại! Vui lòng đăng nhập vào tài khoản của bạn.</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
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
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={loading}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <div className="form-options">
                <label className="checkbox">
                  <input type="checkbox" />
                  <span>Ghi nhớ đăng nhập</span>
                </label>
                <Link to="/forgot-password" className="forgot-link">
                  Quên mật khẩu?
                </Link>
              </div>

              <button
                type="submit"
                className="login-btn btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </form>

            <div className="divider">
              <span>Hoặc tiếp tục với</span>
            </div>

            <div className="social-login">
              <button type="button" className="social-btn facebook" disabled={loading}>
                <FaFacebook />
                Facebook
              </button>
              <button type="button" className="social-btn google" disabled={loading}>
                <FaGoogle />
                Google
              </button>
            </div>

            <div className="login-footer">
              <p>
                Chưa có tài khoản?{' '}
                <Link to="/register" className="link">
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </div>

          <div className="login-hero">
            <div className="hero-content">
              <h2>Khám phá homestay tuyệt vời</h2>
              <p>Đăng nhập để đặt phòng và trải nghiệm những kỳ nghỉ đáng nhớ</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;