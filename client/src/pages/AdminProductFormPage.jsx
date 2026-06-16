import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { CATEGORIES } from '../constants';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  discount: '0',
  stock: '',
  category: '',
  imageUrl: '',
};

const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [currentImage, setCurrentImage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        const names = data.data.map((c) => c.name);
        setCategories(names.length ? names : CATEGORIES);
        if (!isEdit && names.length) {
          setForm((prev) => ({ ...prev, category: names[0] }));
        }
      } catch {
        setCategories(CATEGORIES);
      }
    };
    fetchCategories();
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        const p = data.data;
        setForm({
          name: p.name,
          description: p.description,
          price: p.price,
          discount: p.discount,
          stock: p.stock,
          category: p.category,
          imageUrl: p.imageUrl || '',
        });
        setCurrentImage(p.imageUrl || (p.image ? `http://localhost:5000${p.image}` : ''));
      } catch (err) {
        setError(err.response?.data?.message || 'Помилка завантаження товару');
      }
    };
    fetchProduct();
  }, [id, isEdit]);

  const fetchProducts = async (p = 1) => {
    setProductsLoading(true);
    try {
      const { data } = await api.get('/products', { params: { page: p, limit: 10 } });
      setProducts(data.data);
      setPages(data.pages);
      setPage(p);
    } catch {
      // ignore
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value));
      if (imageFile) fd.append('image', imageFile);

      if (isEdit) {
        await api.put(`/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setSuccess('Товар успішно оновлено!');
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setSuccess('Товар успішно додано!');
        setForm({ ...emptyForm, category: form.category });
        setImageFile(null);
      }
      fetchProducts(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка збереження товару');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Видалити цей товар?')) return;
    try {
      await api.delete(`/products/${productId}`);
      if (isEdit && productId === id) navigate('/admin/products/new');
      else fetchProducts(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка видалення');
    }
  };

  return (
    <div className="page container">
      <div className="admin-header">
        <h1 className="page-title" style={{ margin: 0 }}>{isEdit ? 'Редагувати товар' : 'Додати товар'}</h1>
        <div className="row-actions">
          <Link to="/admin/categories" className="btn btn-outline">Категорії</Link>
          <Link to="/admin" className="btn btn-outline">Список товарів</Link>
        </div>
      </div>

      <div className="form-card" style={{ marginTop: 20, marginBottom: 32 }}>
        {error && <div className="error-msg">{error}</div>}
        {success && <div className="success-msg">{success}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Назва</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Опис</label>
            <textarea name="description" value={form.description} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Ціна (₴)</label>
            <input type="number" step="0.01" min="0" name="price" value={form.price} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Знижка (%)</label>
            <input type="number" min="0" max="100" name="discount" value={form.discount} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Кількість на складі</label>
            <input type="number" min="0" name="stock" value={form.stock} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Категорія</label>
            <select name="category" value={form.category} onChange={handleChange}>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Посилання на зображення (URL)</label>
            <input
              type="url"
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
            {form.imageUrl && (
              <img
                src={form.imageUrl}
                alt="preview"
                style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 6, marginTop: 8, display: 'block' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            )}
          </div>
          <div className="form-group">
            <label>Або завантажити зображення з файлу</label>
            {currentImage && !form.imageUrl && (
              <img src={currentImage} alt="current" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 6, marginBottom: 8, display: 'block' }} />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files[0])} />
          </div>
          <div className="row-actions">
            <button className="btn" type="submit" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Збереження...' : isEdit ? 'Оновити товар' : 'Додати товар'}
            </button>
            {isEdit && (
              <button type="button" className="btn btn-outline" onClick={() => navigate('/admin/products/new')}>
                + Новий товар
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Список товарів */}
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Всі товари</h2>
      {productsLoading ? (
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
              <tr key={p._id} style={p._id === id ? { background: '#fff8ed' } : {}}>
                <td>
                  <img
                    src={p.imageUrl || (p.image ? `http://localhost:5000${p.image}` : 'https://placehold.co/44x44?text=No')}
                    alt={p.name}
                  />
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
            {products.length === 0 && (
              <tr><td colSpan={7}>Товарів ще немає</td></tr>
            )}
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

export default AdminProductFormPage;
