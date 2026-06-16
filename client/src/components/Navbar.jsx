import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../api/axios';
import { CATEGORIES } from '../constants';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const { items: wishItems } = useWishlist();
  const navigate = useNavigate();
  const [categories, setCategories] = useState(CATEGORIES);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        const names = data.data.map((c) => c.name);
        if (names.length) setCategories(names);
      } catch (err) {
        // залишаємо запасний список CATEGORIES
      }
    };
    fetchCategories();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="navbar-brand">BuildStore</Link>
          <div className="navbar-links">
            <Link to="/">Головна</Link>
            <Link to="/catalog">Каталог</Link>
            <Link to="/cart">
              Кошик
              {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
            </Link>
            {user && (
              <Link to="/wishlist">
                Обрані
                {wishItems.length > 0 && <span className="cart-badge">{wishItems.length}</span>}
              </Link>
            )}
            {isAdmin && <Link to="/admin">Адмінпанель</Link>}
            {user ? (
              <>
                <Link to="/account">{user.name}</Link>
                <button onClick={handleLogout}>Вийти</button>
              </>
            ) : (
              <>
                <Link to="/login">Увійти</Link>
                <Link to="/register">Реєстрація</Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
