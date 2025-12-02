import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaStar, FaQrcode, FaCheck } from 'react-icons/fa';
import { apiService } from '../../services/api';
import './HostPaymentMethods.css';

interface PaymentMethod {
  id: number;
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
  qr_code_image: string;
  is_active: boolean;
  is_primary: boolean;
  created_at: string;
}

const HostPaymentMethods: React.FC = () => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState({
    bank_code: '',
    bank_name: '',
    account_number: '',
    account_holder: '',
    is_primary: false
  });
  const [banks] = useState([
    { code: 'VCB', name: 'Vietcombank' },
    { code: 'BIDV', name: 'BIDV' },
    { code: 'VIB', name: 'VIB' },
    { code: 'ACB', name: 'ACB' },
    { code: 'MB', name: 'MB Bank' },
    { code: 'TCB', name: 'Techcombank' },
    { code: 'VPB', name: 'VPBank' },
    { code: 'MSB', name: 'MSB' },
    { code: 'HDB', name: 'HDBank' },
    { code: 'TPB', name: 'TPBank' },
    { code: 'SCB', name: 'SCB' },
    { code: 'OCB', name: 'OCB' }
  ]);

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const response = await apiService.getHostPaymentMethods();
      if (response.success) {
        setPaymentMethods(response.data.payment_methods);
      }
    } catch (error) {
      console.error('Fetch payment methods failed:', error);
    } finally {
      setLoading(false);
    }
  };

   const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingMethod) {
        // Update existing method
        const response = await apiService.updateHostPaymentMethod(editingMethod.id, formData);
        if (response.success) {
          alert('Cập nhật thành công!');
          setShowForm(false);
          setEditingMethod(null);
          resetForm();
          fetchPaymentMethods();
        } else {
          alert(response.message || 'Có lỗi xảy ra khi cập nhật');
        }
      } else {
        // Create new method
        const response = await apiService.createHostPaymentMethod(formData);
        if (response.success) {
          alert('Thêm thành công!');
          setShowForm(false);
          resetForm();
          fetchPaymentMethods();
        } else {
          alert(response.message || 'Có lỗi xảy ra khi thêm');
        }
      }
    } catch (error: any) {
      console.error('Submit payment method failed:', error);
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod(method);
    setFormData({
      bank_code: method.bank_code,
      bank_name: method.bank_name,
      account_number: method.account_number,
      account_holder: method.account_holder,
      is_primary: method.is_primary
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa phương thức thanh toán này?')) return;

    try {
      const response = await apiService.deleteHostPaymentMethod(id);
      if (response.success) {
        alert('Xóa thành công!');
        fetchPaymentMethods();
      }
    } catch (error: any) {
      console.error('Delete payment method failed:', error);
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  const handleSetPrimary = async (id: number) => {
    try {
      const response = await apiService.setPrimaryPaymentMethod(id);
      if (response.success) {
        alert('Đã đặt làm phương thức chính!');
        fetchPaymentMethods();
      }
    } catch (error: any) {
      console.error('Set primary payment method failed:', error);
      alert(error.message || 'Có lỗi xảy ra');
    }
  };

  const resetForm = () => {
    setFormData({
      bank_code: '',
      bank_name: '',
      account_number: '',
      account_holder: '',
      is_primary: false
    });
    setEditingMethod(null);
  };

  const handleBankChange = (bankCode: string) => {
    const selectedBank = banks.find(bank => bank.code === bankCode);
    if (selectedBank) {
      setFormData(prev => ({
        ...prev,
        bank_code: bankCode,
        bank_name: selectedBank.name
      }));
    }
  };

  if (loading) {
    return <div>Đang tải...</div>;
  }

  return (
    <div className="host-payment-methods">
      <div className="page-header">
        <h1>Quản lý phương thức thanh toán</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          <FaPlus />
          Thêm phương thức thanh toán
        </button>
      </div>

      {/* Payment Methods List */}
      <div className="payment-methods-grid">
        {paymentMethods.map(method => (
          <div key={method.id} className={`payment-method-card ${method.is_primary ? 'primary' : ''}`}>
            <div className="card-header">
              <div className="bank-info">
                <h3>{method.bank_name}</h3>
                {method.is_primary && (
                  <span className="primary-badge">
                    <FaStar />
                    Mặc định
                  </span>
                )}
              </div>
              <div className="card-actions">
                {!method.is_primary && (
                  <button 
                    className="btn btn-sm btn-outline"
                    onClick={() => handleSetPrimary(method.id)}
                    title="Đặt làm mặc định"
                  >
                    <FaStar />
                  </button>
                )}
                <button 
                  className="btn btn-sm btn-outline"
                  onClick={() => handleEdit(method)}
                  title="Chỉnh sửa"
                >
                  <FaEdit />
                </button>
                {!method.is_primary && (
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(method.id)}
                    title="Xóa"
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
            </div>

            <div className="card-body">
              <div className="account-info">
                <div className="info-row">
                  <label>Số tài khoản:</label>
                  <span className="account-number">{method.account_number}</span>
                </div>
                <div className="info-row">
                  <label>Chủ tài khoản:</label>
                  <span>{method.account_holder}</span>
                </div>
                <div className="info-row">
                  <label>Mã ngân hàng:</label>
                  <span>{method.bank_code}</span>
                </div>
              </div>

              {method.qr_code_image && (
                <div className="qr-preview">
                  <img src={method.qr_code_image} alt="QR Code" />
                  <p>QR Code tự động tạo</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {paymentMethods.length === 0 && (
          <div className="empty-state">
            <FaQrcode size={48} />
            <h3>Chưa có phương thức thanh toán</h3>
            <p>Thêm phương thức thanh toán để nhận thanh toán từ khách hàng</p>
            <button 
              className="btn btn-primary"
              onClick={() => setShowForm(true)}
            >
              <FaPlus />
              Thêm phương thức đầu tiên
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingMethod ? 'Chỉnh sửa' : 'Thêm'} phương thức thanh toán</h2>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="payment-form">
              <div className="form-group">
                <label>Ngân hàng *</label>
                <select 
                  value={formData.bank_code}
                  onChange={(e) => handleBankChange(e.target.value)}
                  required
                >
                  <option value="">Chọn ngân hàng</option>
                  {banks.map(bank => (
                    <option key={bank.code} value={bank.code}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Số tài khoản *</label>
                <input
                  type="text"
                  value={formData.account_number}
                  onChange={(e) => setFormData(prev => ({ ...prev, account_number: e.target.value }))}
                  placeholder="Nhập số tài khoản"
                  required
                />
              </div>

              <div className="form-group">
                <label>Chủ tài khoản *</label>
                <input
                  type="text"
                  value={formData.account_holder}
                  onChange={(e) => setFormData(prev => ({ ...prev, account_holder: e.target.value }))}
                  placeholder="Nhập tên chủ tài khoản"
                  required
                />
              </div>

              <div className="form-check">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.is_primary}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_primary: e.target.checked }))}
                  />
                  <span className="checkmark"></span>
                  Đặt làm phương thức thanh toán mặc định
                </label>
                <small>
                  {`Phương thức mặc định sẽ được hiển thị đầu tiên cho khách hàng. ${
                    paymentMethods.some(m => m.is_primary) && !editingMethod?.is_primary 
                      ? 'Phương thức hiện tại sẽ bị thay thế.' 
                      : ''
                  }`}
                </small>
              </div>

              <div className="form-actions">
                <button 
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  <FaCheck />
                  {editingMethod ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HostPaymentMethods;