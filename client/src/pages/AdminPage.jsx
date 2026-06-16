import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const AdminPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchProducts = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', { params: { page: p, limit: 15 } });
      setProducts(data.data);
      setPages(data.pages);
      setPage(p);
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка завантаження');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Видалити цей товар?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка видалення');
    }
  };

  return (
    <div className="page container">
      <div className="admin-header">
        <h1 className="page-title" style={{ margin: 0 }}>Адмінпанель — Товари</h1>
        <div className="row-actions">
          <Link to="/admin/categories" className="btn btn-outline">Категорії</Link>
          <Link to="/admin/products/new" className="btn">+ Додати товар</Link>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {loading ? (
        <p>Завантаження...</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Фото</th>
              <th>Назва</th>
              <th>Категорія</th>
              <th>Ціна</th>
              <th>Знижка</th>
              <th>Склад</th>
              <th>Дії</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>
                  <img src={p.imageUrl || (p.image ? `http://localhost:5000${p.image}` : 'https://placehold.co/44x44?text=No')} alt={p.name} />
                </td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.price} ₴</td>
                <td>{p.discount}%</td>
                <td>{p.stock}</td>
                <td>
                  <div className="row-actions">
                    <Link to={`/admin/products/${p._id}/edit`} className="btn btn-sm btn-outline">
                      Редагувати
                    </Link>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p._id)}>
                      Видалити
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pages > 1 && (
        <div className="pagination">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={p === page ? 'active' : ''} onClick={() => fetchProducts(p)}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
