import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

const WishlistPage = () => {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="page container">
        <h1 className="page-title">Обрані</h1>
        <div className="empty-msg">
          Список бажаного порожній. <Link to="/">Перейти до каталогу</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <h1 className="page-title">Обрані ({items.length})</h1>

      <div className="product-grid">
        {items.map((product) => {
          const hasDiscount = product.discount > 0;
          const finalPrice = (product.price * (1 - (product.discount || 0) / 100)).toFixed(2);
          return (
            <div className="product-card" key={product._id}>
              <div className="product-card-img-wrap">
                {hasDiscount && <span className="discount-badge">-{product.discount}%</span>}
                <button
                  className="wish-btn wished"
                  onClick={() => removeFromWishlist(product._id)}
                  title="Видалити з бажаного"
                >
                  ♥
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
                <button
                  className="btn"
                  disabled={product.stock === 0}
                  onClick={() => { addToCart(product, 1); removeFromWishlist(product._id); }}
                >
                  {product.stock === 0 ? 'Немає в наявності' : 'У кошик'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 24, textAlign: 'right' }}>
        <button className="btn btn-secondary" onClick={clearWishlist}>
          Очистити список
        </button>
      </div>
    </div>
  );
};

export default WishlistPage;
