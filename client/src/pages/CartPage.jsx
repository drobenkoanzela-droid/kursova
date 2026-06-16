import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CartPage = () => {
  const { items, removeFromCart, updateQty, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [form, setForm] = useState({ name: '', phone: '', address: '', cardNumber: '', cardExpiry: '', cardCvv: '' });
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const shipping = user?.shippingAddress;
    if (shipping && (shipping.fullName || shipping.phone || shipping.address)) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || shipping.fullName || '',
        phone: prev.phone || shipping.phone || '',
        address: prev.address || shipping.address || '',
      }));
    }
  }, [user]);

  const handleInput = (e) => {
    const { name, value } = e.target;
    let v = value;
    if (name === 'cardNumber') v = value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
    if (name === 'cardExpiry') {
      v = value.replace(/\D/g, '').slice(0, 4);
      if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
    }
    if (name === 'cardCvv') v = value.replace(/\D/g, '').slice(0, 3);
    setForm(prev => ({ ...prev, [name]: v }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Введіть ваше ім'я";
    if (!/^\+?[\d\s\-]{10,13}$/.test(form.phone)) e.phone = 'Невірний формат телефону';
    if (!form.address.trim()) e.address = 'Введіть адресу доставки';
    if (paymentMethod === 'card') {
      if (form.cardNumber.replace(/\s/g, '').length !== 16) e.cardNumber = 'Введіть 16 цифр картки';
      if (!/^\d{2}\/\d{2}$/.test(form.cardExpiry)) e.cardExpiry = 'Формат ММ/РР';
      if (form.cardCvv.length !== 3) e.cardCvv = 'Введіть 3 цифри CVV';
    }
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSuccess(true);
    clearCart();
  };

  if (items.length === 0 && !success) {
    return (
      <div className="page container">
        <h1 className="page-title">Кошик</h1>
        <div className="empty-msg">
          Кошик порожній. <Link to="/">Перейти до каталогу</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <h1 className="page-title">Кошик</h1>

      {!success ? (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Товар</th>
                <th>Ціна</th>
                <th>Кількість</th>
                <th>Сума</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const price = item.price * (1 - (item.discount || 0) / 100);
                return (
                  <tr key={item._id}>
                    <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={item.imageUrl || (item.image ? `http://localhost:5000${item.image}` : 'https://placehold.co/60x60?text=No+Image')}
                        alt={item.name}
                      />
                      <Link to={`/products/${item._id}`}>{item.name}</Link>
                    </td>
                    <td>{price.toFixed(2)} ₴</td>
                    <td>
                      <input
                        type="number"
                        className="qty-input"
                        min={1}
                        max={item.stock}
                        value={item.qty}
                        onChange={(e) =>
                          updateQty(item._id, Math.max(1, Math.min(Number(e.target.value), item.stock)))
                        }
                      />
                    </td>
                    <td>{(price * item.qty).toFixed(2)} ₴</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => removeFromCart(item._id)}>
                        Видалити
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="cart-summary">
            <h3>Разом: {totalPrice.toFixed(2)} ₴</h3>
            <button className="btn btn-secondary" onClick={clearCart} style={{ marginRight: 10 }}>
              Очистити кошик
            </button>
            <button className="btn" onClick={() => setShowPayment(true)}>Оформити замовлення</button>
          </div>
        </>
      ) : (
        <div className="payment-success">
          <div className="success-icon">✓</div>
          <h2>Замовлення оформлено!</h2>
          <p>Дякуємо за ваше замовлення. Менеджер зв'яжеться з вами найближчим часом.</p>
          <Link to="/" className="btn" style={{ marginTop: 16, display: 'inline-block' }}>На головну</Link>
        </div>
      )}

      {showPayment && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowPayment(false)}>
          <div className="modal-box">
            <button className="modal-close" onClick={() => setShowPayment(false)}>✕</button>
            <h2 className="modal-title">Оформлення замовлення</h2>

            <div className="modal-section">
              <h3>Контактна інформація</h3>
              {user?.shippingAddress?.address && (
                <p style={{ fontSize: 13, color: '#777', marginTop: -6, marginBottom: 12 }}>
                  Дані підставлено з вашого акаунту. Змінити їх можна на сторінці «Мій акаунт».
                </p>
              )}
              <div className="form-group">
                <label>Ім'я та прізвище</label>
                <input
                  className={`form-control ${errors.name ? 'input-error' : ''}`}
                  name="name" value={form.name} onChange={handleInput}
                  placeholder="Іван Іванов"
                />
                {errors.name && <span className="error-msg">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label>Телефон</label>
                <input
                  className={`form-control ${errors.phone ? 'input-error' : ''}`}
                  name="phone" value={form.phone} onChange={handleInput}
                  placeholder="+380 XX XXX XX XX"
                />
                {errors.phone && <span className="error-msg">{errors.phone}</span>}
              </div>
              <div className="form-group">
                <label>Адреса доставки</label>
                <input
                  className={`form-control ${errors.address ? 'input-error' : ''}`}
                  name="address" value={form.address} onChange={handleInput}
                  placeholder="м. Київ, вул. Хрещатик, 1"
                />
                {errors.address && <span className="error-msg">{errors.address}</span>}
              </div>
            </div>

            <div className="modal-section">
              <h3>Спосіб оплати</h3>
              <div className="payment-methods">
                <label className={`method-btn ${paymentMethod === 'card' ? 'active' : ''}`}>
                  <input type="radio" name="method" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                  💳 Карткою онлайн
                </label>
                <label className={`method-btn ${paymentMethod === 'cash' ? 'active' : ''}`}>
                  <input type="radio" name="method" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} />
                  💵 Готівкою при отриманні
                </label>
              </div>

              {paymentMethod === 'card' && (
                <div className="card-fields">
                  <div className="form-group">
                    <label>Номер картки</label>
                    <input
                      className={`form-control ${errors.cardNumber ? 'input-error' : ''}`}
                      name="cardNumber" value={form.cardNumber} onChange={handleInput}
                      placeholder="0000 0000 0000 0000"
                    />
                    {errors.cardNumber && <span className="error-msg">{errors.cardNumber}</span>}
                  </div>
                  <div className="card-row">
                    <div className="form-group">
                      <label>Термін дії</label>
                      <input
                        className={`form-control ${errors.cardExpiry ? 'input-error' : ''}`}
                        name="cardExpiry" value={form.cardExpiry} onChange={handleInput}
                        placeholder="ММ/РР"
                      />
                      {errors.cardExpiry && <span className="error-msg">{errors.cardExpiry}</span>}
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input
                        className={`form-control ${errors.cardCvv ? 'input-error' : ''}`}
                        name="cardCvv" value={form.cardCvv} onChange={handleInput}
                        placeholder="123"
                      />
                      {errors.cardCvv && <span className="error-msg">{errors.cardCvv}</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-total">
              До сплати: <strong>{totalPrice.toFixed(2)} ₴</strong>
            </div>

            <button className="btn modal-submit" onClick={handleSubmit}>
              {paymentMethod === 'card' ? '💳 Оплатити' : '✅ Підтвердити замовлення'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
