import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const sliderImages = [
  { src: '/slider/slide1.jpg' },
  { src: '/slider/slide2.png' },
  { src: '/slider/slide3.jpg' },
  { src: '/slider/slide4.jpg' },
  { src: '/slider/slide5.jpg' },
];

const SLIDE_COLORS = ['#2c3e50', '#1a3c5e', '#2d4a22', '#4a2d1a', '#2d1a4a'];

const Slider = () => {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => setCurrent((c) => (c + 1) % sliderImages.length), []);
  const prev = () => setCurrent((c) => (c - 1 + sliderImages.length) % sliderImages.length);

  useEffect(() => {
    const t = setInterval(next, 4000);
    return () => clearInterval(t);
  }, [next]);

  return (
    <div className="slider">
      {sliderImages.map((slide, i) => (
        <div key={i} className={`slider-slide${i === current ? ' active' : ''}`}
          style={{ background: SLIDE_COLORS[i] }}>
          {slide.src
            ? <img src={slide.src} alt="" />
            : (
              <div className="slider-placeholder">
                <div className="slider-placeholder-icon">🏗️</div>
                <div className="slider-placeholder-hint">
                  Додайте фото: <code>assets/slider/slide{i + 1}.jpg</code>
                </div>
              </div>
            )
          }
        </div>
      ))}

      <button className="slider-arrow slider-arrow-left" onClick={prev}>&#8249;</button>
      <button className="slider-arrow slider-arrow-right" onClick={next}>&#8250;</button>

      <div className="slider-dots">
        {sliderImages.map((_, i) => (
          <button key={i} className={`slider-dot${i === current ? ' active' : ''}`}
            onClick={() => setCurrent(i)} />
        ))}
      </div>
    </div>
  );
};

const TopProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { isWished, toggleWishlist } = useWishlist();
  const { user } = useAuth();
  const [authModal, setAuthModal] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products', { params: { limit: 100 } });
        const shuffled = [...data.data].sort(() => Math.random() - 0.5).slice(0, 10);
        setProducts(shuffled);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) return <p>Завантаження товарів...</p>;
  if (products.length === 0) return null;

  return (
    <>
      {authModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setAuthModal(false)}>
          <div className="modal-box auth-modal">
            <button className="modal-close" onClick={() => setAuthModal(false)}>✕</button>
            <div className="auth-modal-icon">♥</div>
            <h2 className="modal-title">Увійдіть, щоб зберегти</h2>
            <p className="auth-modal-desc">Щоб додавати товари до списку обраних, потрібно увійти або зареєструватися.</p>
            <div className="auth-modal-btns">
              <Link className="btn" to="/login" onClick={() => setAuthModal(false)}>Увійти</Link>
              <Link className="btn btn-outline" to="/register" onClick={() => setAuthModal(false)}>Реєстрація</Link>
            </div>
          </div>
        </div>
      )}
      <div className="product-grid">
        {products.map((product) => {
          const hasDiscount = product.discount > 0;
          const finalPrice = (product.price * (1 - product.discount / 100)).toFixed(2);
          const wished = isWished(product._id);
          return (
            <div className="product-card" key={product._id}>
              <div className="product-card-img-wrap">
                {hasDiscount && <span className="discount-badge">-{product.discount}%</span>}
                <button
                  className={`wish-btn${wished ? ' wished' : ''}`}
                  onClick={() => user ? toggleWishlist(product) : setAuthModal(true)}
                  title={wished ? 'Видалити з обраних' : 'Додати до обраних'}
                >
                  {wished ? '♥' : '♡'}
                </button>
                <Link to={`/products/${product._id}`}>
                  <img
                    className="product-card-img"
                    src={product.imageUrl || (product.image ? `http://localhost:5000${product.image}` : 'https://placehold.co/300x200?text=No+Image')}
                    alt={product.name}
                  />
                </Link>
              </div>
              <div className="product-card-body">
                <span className="product-card-cat">{product.category}</span>
                <Link to={`/products/${product._id}`}>
                  <div className="product-card-name">{product.name}</div>
                </Link>
                <div className="price-row">
                  {hasDiscount && <span className="price-old">{product.price} ₴</span>}
                  <span className="price-new">{finalPrice} ₴</span>
                </div>
                <span className={`stock-info ${product.stock === 0 ? 'out' : ''}`}>
                  {product.stock > 0 ? `В наявності: ${product.stock}` : 'Немає в наявності'}
                </span>
                <button className="btn" disabled={product.stock === 0} onClick={() => addToCart(product, 1)}>
                  {product.stock === 0 ? 'Немає в наявності' : 'У кошик'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

const HomePage = () => (
  <div>
    <Slider />
    <div className="page container">
      <div className="top-products-header">
        <h2 className="top-products-title">Популярні товари</h2>
        <Link to="/catalog" className="btn btn-outline">Весь каталог →</Link>
      </div>
      <TopProducts />
    </div>
  </div>
);

export default HomePage;
