import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const AccountPage = () => {
  const { user, updateProfile } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    password: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [shippingForm, setShippingForm] = useState({
    fullName: user?.shippingAddress?.fullName || '',
    phone: user?.shippingAddress?.phone || '',
    address: user?.shippingAddress?.address || '',
  });
  const [shippingError, setShippingError] = useState('');
  const [shippingSuccess, setShippingSuccess] = useState('');
  const [shippingLoading, setShippingLoading] = useState(false);

  const handleProfileChange = (e) => {
    setProfileForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordChange = (e) => {
    setPasswordForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleShippingChange = (e) => {
    setShippingForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setProfileError("Заповніть ім'я та email");
      return;
    }

    setProfileLoading(true);
    try {
      await updateProfile({ name: profileForm.name, email: profileForm.email });
      setProfileSuccess('Дані успішно оновлено');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Помилка оновлення даних');
    } finally {
      setProfileLoading(false);
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordForm.currentPassword || !passwordForm.password) {
      setPasswordError('Заповніть усі поля паролів');
      return;
    }
    if (passwordForm.password.length < 6) {
      setPasswordError('Новий пароль має містити щонайменше 6 символів');
      return;
    }
    if (passwordForm.password !== passwordForm.confirmPassword) {
      setPasswordError('Паролі не співпадають');
      return;
    }

    setPasswordLoading(true);
    try {
      await updateProfile({
        currentPassword: passwordForm.currentPassword,
        password: passwordForm.password,
      });
      setPasswordSuccess('Пароль успішно змінено');
      setPasswordForm({ currentPassword: '', password: '', confirmPassword: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Помилка зміни пароля');
    } finally {
      setPasswordLoading(false);
    }
  };

  const submitShipping = async (e) => {
    e.preventDefault();
    setShippingError('');
    setShippingSuccess('');

    setShippingLoading(true);
    try {
      await updateProfile({ shippingAddress: shippingForm });
      setShippingSuccess('Дані доставки збережено');
    } catch (err) {
      setShippingError(err.response?.data?.message || 'Помилка збереження даних доставки');
    } finally {
      setShippingLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="page container">
      <h1 className="page-title">Мій акаунт</h1>

      <div className="account-grid">
        <div className="form-card">
          <h3>Особисті дані</h3>
          {profileError && <div className="error-msg">{profileError}</div>}
          {profileSuccess && <div className="success-msg">{profileSuccess}</div>}
          <form onSubmit={submitProfile}>
            <div className="form-group">
              <label>Ім'я</label>
              <input type="text" name="name" value={profileForm.name} onChange={handleProfileChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={profileForm.email} onChange={handleProfileChange} required />
            </div>
            {user.role === 'admin' && (
              <div className="form-group">
                <label>Роль</label>
                <input type="text" value="Адміністратор" disabled />
              </div>
            )}
            <button className="btn" type="submit" disabled={profileLoading} style={{ width: '100%' }}>
              {profileLoading ? 'Збереження...' : 'Зберегти дані'}
            </button>
          </form>
        </div>

        <div className="form-card">
          <h3>Зміна пароля</h3>
          {passwordError && <div className="error-msg">{passwordError}</div>}
          {passwordSuccess && <div className="success-msg">{passwordSuccess}</div>}
          <form onSubmit={submitPassword}>
            <div className="form-group">
              <label>Поточний пароль</label>
              <input
                type="password" name="currentPassword"
                value={passwordForm.currentPassword} onChange={handlePasswordChange} required
              />
            </div>
            <div className="form-group">
              <label>Новий пароль</label>
              <input
                type="password" name="password"
                value={passwordForm.password} onChange={handlePasswordChange} required
              />
            </div>
            <div className="form-group">
              <label>Підтвердження нового пароля</label>
              <input
                type="password" name="confirmPassword"
                value={passwordForm.confirmPassword} onChange={handlePasswordChange} required
              />
            </div>
            <button className="btn" type="submit" disabled={passwordLoading} style={{ width: '100%' }}>
              {passwordLoading ? 'Збереження...' : 'Змінити пароль'}
            </button>
          </form>
        </div>

        <div className="form-card">
          <h3>Дані доставки</h3>
          <p style={{ fontSize: 13, color: '#777', marginTop: -6, marginBottom: 14 }}>
            Ці дані автоматично підставлятимуться під час оформлення замовлення.
          </p>
          {shippingError && <div className="error-msg">{shippingError}</div>}
          {shippingSuccess && <div className="success-msg">{shippingSuccess}</div>}
          <form onSubmit={submitShipping}>
            <div className="form-group">
              <label>Ім'я та прізвище</label>
              <input
                type="text" name="fullName" value={shippingForm.fullName} onChange={handleShippingChange}
                placeholder="Іван Іванов"
              />
            </div>
            <div className="form-group">
              <label>Телефон</label>
              <input
                type="text" name="phone" value={shippingForm.phone} onChange={handleShippingChange}
                placeholder="+380 XX XXX XX XX"
              />
            </div>
            <div className="form-group">
              <label>Адреса доставки</label>
              <input
                type="text" name="address" value={shippingForm.address} onChange={handleShippingChange}
                placeholder="м. Київ, вул. Хрещатик, 1"
              />
            </div>
            <button className="btn" type="submit" disabled={shippingLoading} style={{ width: '100%' }}>
              {shippingLoading ? 'Збереження...' : 'Зберегти дані доставки'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
