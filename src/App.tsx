import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import HomePage from './pages/HomePage/HomePage';
import HomestayList from './pages/Homestay/HomestayList';
import HomestayDetail from './pages/Homestay/HomestayDetail';
import Login from './components/Authentication/Login';
import Register from './components/Authentication/Register';
import UserProfile from './pages/UserProfile/UserProfile';
import AdminDashboard from './pages/Admin/AdminDashboard';
import HostDashboard from './pages/Host/HostDashboard';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import BookingPage from './pages/Booking/BookingPage';
import BookingConfirmationPage from './pages/Booking/BookingConfirmationPage';
import HostPaymentMethods from './pages/Host/HostPaymentMethods';
import HostLayout from './components/HostLayout/HostLayout';

import './App.css';

const App: React.FC = () => {
  return (
    <Router>
      <div className="App">
        {/* Header chỉ hiển thị cho user thông thường */}
        <Routes>
          <Route path="/admin/*" element={null} />
          <Route path="/host/*" element={null} />
          <Route path="*" element={<Header />} />
        </Routes>
        
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/homestays" element={<HomestayList />} />
            <Route path="/homestay/:id" element={<HomestayDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/booking-confirmation/:id" element={
  <ProtectedRoute requiredRole="user">
    <BookingConfirmationPage />
  </ProtectedRoute>
} />
            
            {/* Protected User Routes */}
            <Route path="/profile" element={
              <ProtectedRoute requiredRole="user">
                <UserProfile />
              </ProtectedRoute>
            } />

            {/* THÊM BOOKING ROUTE */}
            <Route path="/booking/:id" element={
              <ProtectedRoute requiredRole="user">
                <BookingPage />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin/*" element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />

           <Route path="/host/*" element={
  <ProtectedRoute requiredRole="host">
    <HostDashboard />
  </ProtectedRoute>
} />

{/* Giữ route payment methods riêng */}
<Route path="/host/payment-methods" element={
  <ProtectedRoute requiredRole="host">
    <HostPaymentMethods />
  </ProtectedRoute>
} />

            {/* 404 Route */}
            <Route path="*" element={
              <div className="not-found">
                <h2>404 - Trang không tồn tại</h2>
                <p>Trang bạn đang tìm kiếm không tồn tại.</p>
              </div>
            } />
          </Routes>
        </main>

        {/* Footer chỉ hiển thị cho user thông thường */}
        <Routes>
          <Route path="/admin/*" element={null} />
          <Route path="/host/*" element={null} />
          <Route path="*" element={<Footer />} />
        </Routes>
      </div>
    </Router> 
  );
};

export default App;