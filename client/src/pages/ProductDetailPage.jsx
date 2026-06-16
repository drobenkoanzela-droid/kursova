import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const StarRating = ({ value, onChange }) => (
  <div className="star-rating">
    {[1, 2, 3, 4, 5].map((s) => (
      <button
        key={s}
        type="button"
        className={`star-btn${value >= s ? ' active' : ''}`}
        onClick={() => onChange && onChange(s)}
      >
        ★
      </button>
    ))}
  </div>
);

const StarDisplay = ({ value }) => (
  <span className="star-display">
    {[1, 2, 3, 4, 5].map((s) => (
      <span key={s} className={s <= value ? 'star-on' : 'star-off'}>★</span>
    ))}
  </span>
);

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Товар не знайдено');
      }
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    const fetchReviews = async () => {
      setReviewsLoading(true);
      try {
        const { data } = await api.get(`/reviews/${id}`);
        setReviews(data.data);
      } catch {
        // ignore
      } finally {
        setReviewsLoading(false);
      }
    };
    fetchReviews();
  }, [id]);

  if (error) return (
    <div className="page container">
      <div className="error-msg">{error}</div>
      <button className="btn btn-secondary" onClick={() => navigate('/')}>На головну</button>
    </div>
  );

  if (!product) return <div className="page container"><p>Завантаження...</p></div>;

  const finalPrice = (product.price * (1 - product.discount / 100)).toFixed(2);

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) { setReviewError('Напишіть текст відгуку'); return; }
    setSubmitting(true);
    setReviewError('');
    setReviewSuccess('');
    try {
      const { data } = await api.post(`/reviews/${id}`, { rating, comment });
      setReviews((prev) => [data.data, ...prev]);
      setComment('');
      setRating(5);
      setReviewSuccess('Відгук успішно додано!');
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Помилка при додаванні відгуку');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Видалити цей відгук?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
    } catch (err) {
      alert(err.response?.data?.message || 'Помилка при видаленні');
    }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const userReview = user ? reviews.find((r) => r.user === user._id) : null;

  return (
    <div className="page container">
      <Link to="/">&larr; Назад до каталогу</Link>
      <div className="product-detail" style={{ marginTop: 16 }}>
        <img
          src={product.imageUrl || (product.image ? `http://localhost:5000${product.image}` : 'https://placehold.co/500x400?text=No+Image')}
          alt={product.name}
        />
        <div>
          <span className="product-card-cat">{product.category}</span>
          <h1>{product.name}</h1>
          <p>{product.description}</p>

          <div className="price-row" style={{ marginBottom: 12 }}>
            {product.discount > 0 && <span className="price-old">{product.price} ₴</span>}
            <span className="price-new" style={{ fontSize: 24 }}>{finalPrice} ₴</span>
            {product.discount > 0 && <span className="discount-badge" style={{ position: 'static' }}>-{product.discount}%</span>}
          </div>

          {avgRating && (
            <div className="review-avg">
              <StarDisplay value={Math.round(avgRating)} />
              <span>{avgRating} / 5 ({reviews.length} {reviews.length === 1 ? 'відгук' : reviews.length < 5 ? 'відгуки' : 'відгуків'})</span>
            </div>
          )}

          <p className={`stock-info ${product.stock === 0 ? 'out' : ''}`}>
            {product.stock > 0 ? `В наявності: ${product.stock} шт.` : 'Немає в наявності'}
          </p>

          {added && <div className="success-msg">Товар додано до кошика!</div>}

          <div style={{ marginTop: 12 }}>
            <input
              type="number"
              className="qty-input"
              min={1}
              max={product.stock}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(Number(e.target.value), product.stock)))}
              disabled={product.stock === 0}
            />
            <button className="btn" disabled={product.stock === 0} onClick={handleAdd}>
              {product.stock === 0 ? 'Немає в наявності' : 'Додати до кошика'}
            </button>
          </div>
        </div>
      </div>

      {/* ===== ВІДГУКИ ===== */}
      <section className="reviews-section">
        <h2 className="reviews-title">
          Відгуки {reviews.length > 0 && <span className="reviews-count">{reviews.length}</span>}
        </h2>

        {/* Форма або заклик авторизуватись */}
        {!user ? (
          <div className="review-auth-prompt">
            <p>Щоб залишити відгук, потрібно</p>
            <div className="auth-modal-btns" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
              <button className="btn" onClick={() => navigate('/login')}>Увійти</button>
              <button className="btn btn-outline" onClick={() => navigate('/register')}>Реєстрація</button>
            </div>
          </div>
        ) : userReview ? (
          <div className="review-already">Ви вже залишили відгук на цей товар.</div>
        ) : (
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <h3>Ваш відгук</h3>
            <div className="form-group">
              <label>Оцінка</label>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <div className="form-group">
              <label>Коментар</label>
              <textarea
                className={`form-control${reviewError ? ' input-error' : ''}`}
                rows={4}
                placeholder="Поділіться враженнями про товар..."
                value={comment}
                onChange={(e) => { setComment(e.target.value); setReviewError(''); }}
              />
              {reviewError && <span className="error-msg">{reviewError}</span>}
            </div>
            {reviewSuccess && <div className="success-msg">{reviewSuccess}</div>}
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? 'Збереження...' : 'Опублікувати відгук'}
            </button>
          </form>
        )}

        {/* Список відгуків */}
        <div className="reviews-list">
          {reviewsLoading && <p>Завантаження відгуків...</p>}
          {!reviewsLoading && reviews.length === 0 && (
            <p className="no-reviews">Відгуків поки немає. Будьте першим!</p>
          )}
          {reviews.map((r) => {
            const canDelete = user && (user._id === r.user || user.role === 'admin');
            return (
              <div className="review-card" key={r._id}>
                <div className="review-card-header">
                  <div>
                    <span className="review-author">{r.userName}</span>
                    <StarDisplay value={r.rating} />
                  </div>
                  <div className="review-card-meta">
                    <span className="review-date">
                      {new Date(r.createdAt).toLocaleDateString('uk-UA')}
                    </span>
                    {canDelete && (
                      <button
                        className="review-delete-btn"
                        onClick={() => handleDeleteReview(r._id)}
                        title="Видалити відгук"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
                <p className="review-comment">{r.comment}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
