import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isWished, toggleWishlist } = useWishlist();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const hasDiscount = product.discount > 0;
  const finalPrice = (product.price * (1 - product.discount / 100)).toFixed(2);
  const wished = isWished(product._id);

  const handleWishClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    toggleWishlist(product);
  };

  return (
    <>
      <div className="product-card">
        <div className="product-card-img-wrap">
          {hasDiscount && <span className="discount-badge">-{product.discount}%</span>}
          <button
            className={`wish-btn${wished ? ' wished' : ''}`}
            onClick={handleWishClick}
            title={wished ? 'Видалити з бажаного' : 'Додати до бажаного'}
          >
            {wished ? '♥' : '♡'}
          </button>
          {isAdmin && (
            <Link
              to={`/admin/products/${product._id}/edit`}
              className="edit-btn"
              title="Редагувати товар"
              onClick={(e) => e.stopPropagation()}
            >
              ✏
            </Link>
          )}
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
          <button
            className="btn"
            disabled={product.stock === 0}
            onClick={() => addToCart(product, 1)}
          >
            {product.stock === 0 ? 'Немає в наявності' : 'У кошик'}
          </button>
        </div>
      </div>

      {showAuthModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAuthModal(false)}>
          <div className="modal-box auth-modal">
            <button className="modal-close" onClick={() => setShowAuthModal(false)}>✕</button>
            <div className="auth-modal-icon">♥</div>
            <h2 className="modal-title">Увійдіть, щоб зберегти</h2>
            <p className="auth-modal-desc">
              Щоб додавати товари до списку бажаного, потрібно увійти або зареєструватися.
            </p>
            <div className="auth-modal-btns">
              <button className="btn" onClick={() => { setShowAuthModal(false); navigate('/login'); }}>
                Увійти
              </button>
              <button className="btn btn-outline" onClick={() => { setShowAuthModal(false); navigate('/register'); }}>
                Реєстрація
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductCard;
