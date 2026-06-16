import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const emptyForm = { name: '', description: '' };

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/categories');
      setCategories(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка завантаження категорій');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEdit = (category) => {
    setEditingId(category._id);
    setForm({ name: category.name, description: category.description || '' });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
      } else {
        await api.post('/categories', form);
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка збереження категорії');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Видалити цю категорію?')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка видалення категорії');
    }
  };

  return (
    <div className="page container">
      <div className="admin-header">
        <h1 className="page-title" style={{ margin: 0 }}>Адмінпанель — Категорії</h1>
        <div className="row-actions">
          <Link to="/admin" className="btn btn-outline">Товари</Link>
          <button className="btn" onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }}>
            + Додати категорію
          </button>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {showForm && (
        <div className="form-card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginTop: 0, marginBottom: 16 }}>
            {editingId ? 'Редагувати категорію' : 'Нова категорія'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Назва категорії</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Опис (необов'язково)</label>
              <textarea name="description" value={form.description} onChange={handleChange} />
            </div>
            <div className="row-actions">
              <button className="btn" type="submit" disabled={saving}>
                {saving ? 'Збереження...' : editingId ? 'Оновити категорію' : 'Додати категорію'}
              </button>
              <button type="button" className="btn btn-outline" onClick={handleCancelEdit}>
                Скасувати
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p>Завантаження...</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Назва</th>
              <th>Опис</th>
              <th>Дії</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.description}</td>
                <td>
                  <div className="row-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => handleEdit(c)}>
                      Редагувати
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c._id)}>
                      Видалити
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={3}>Категорій ще немає</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
