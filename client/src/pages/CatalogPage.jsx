import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { CATEGORIES } from '../constants';

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pages, setPages] = useState(1);
  const [categories, setCategories] = useState(CATEGORIES);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        const names = data.data.map((c) => c.name);
        if (names.length) setCategories(names);
      } catch (err) {
        // залишаємо запасний список
      }
    };
    fetchCategories();
  }, []);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || '';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { page, limit: 15 };
        if (category) params.category = category;
        if (search) params.search = search;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;

        const { data } = await api.get('/products', { params });
        setProducts(data.data);
        setPages(data.pages);
      } catch (err) {
        setError(err.response?.data?.message || 'Помилка завантаження товарів');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, search, minPrice, maxPrice, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', p);
    setSearchParams(next);
  };

  const getPrice = (p) => p.price * (1 - (p.discount || 0) / 100);

  const sortedProducts = [...products].sort((a, b) => {
    switch (sort) {
      case 'name-asc':
        return a.name.localeCompare(b.name, 'uk');
      case 'name-desc':
        return b.name.localeCompare(a.name, 'uk');
      case 'price-asc':
        return getPrice(a) - getPrice(b);
      case 'price-desc':
        return getPrice(b) - getPrice(a);
      default:
        return 0;
    }
  });

  return (
    <div className="page container">
      <h1 className="page-title">
        {category ? `Категорія: ${category}` : 'Каталог товарів'}
      </h1>

      <div className="category-tabs">
        <Link
          to="/catalog"
          className={`category-tab${!category ? ' active' : ''}`}
          onClick={() => updateParam('category', '')}
        >Усі категорії</Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            to={`/catalog?category=${encodeURIComponent(cat)}`}
            className={`category-tab${category === cat ? ' active' : ''}`}
          >
            {cat}
          </Link>
        ))}
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Пошук за назвою..."
          defaultValue={search}
          onKeyDown={(e) => {
            if (e.key === 'Enter') updateParam('search', e.target.value);
          }}
          onBlur={(e) => updateParam('search', e.target.value)}
        />
        <input
          type="number"
          placeholder="Ціна від"
          defaultValue={minPrice}
          onBlur={(e) => updateParam('minPrice', e.target.value)}
        />
        <input
          type="number"
          placeholder="Ціна до"
          defaultValue={maxPrice}
          onBlur={(e) => updateParam('maxPrice', e.target.value)}
        />
        <select value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
          <option value="">Сортування</option>
          <option value="name-asc">За назвою (А-Я)</option>
          <option value="name-desc">За назвою (Я-А)</option>
          <option value="price-asc">Ціна: від низької</option>
          <option value="price-desc">Ціна: від високої</option>
        </select>
      </div>

      {loading && <p>Завантаження...</p>}
      {error && <div className="error-msg">{error}</div>}

      {!loading && !error && products.length === 0 && (
        <div className="empty-msg">Товари не знайдено</div>
      )}

      <div className="product-grid">
        {sortedProducts.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>

      {pages > 1 && (
        <div className="pagination">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={p === page ? 'active' : ''}
              onClick={() => goToPage(p)}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
