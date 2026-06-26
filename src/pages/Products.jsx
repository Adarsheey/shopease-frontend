import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/products/ProductCard';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';
  const sort = searchParams.get('sort') || '';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    api.get('/products/categories').then(r => setCategories(['All', ...r.data]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 12 });
    if (search) params.set('search', search);
    if (category !== 'All') params.set('category', category);
    if (sort) params.set('sort', sort);

    api.get(`/products?${params}`)
      .then(r => { setProducts(r.data.products); setTotal(r.data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, category, sort, page]);

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  return (
    <div className="products-page">
      <div className="container">
        <div className="products-header">
          <h1>All Products <span className="count">({total})</span></h1>

          {/* Search */}
          <div className="search-bar">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setParam('search', e.target.value)}
            />
          </div>
        </div>

        <div className="products-layout">
          {/* Sidebar filters */}
          <aside className="filters">
            <div className="filter-section">
              <h3><SlidersHorizontal size={16} /> Filters</h3>
            </div>
            <div className="filter-section">
              <h4>Category</h4>
              {categories.map(c => (
                <button
                  key={c}
                  className={`filter-btn ${category === c ? 'active' : ''}`}
                  onClick={() => setParam('category', c === 'All' ? '' : c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="filter-section">
              <h4>Sort By</h4>
              {[
                { value: '', label: 'Relevance' },
                { value: 'newest', label: 'Newest' },
                { value: 'price_asc', label: 'Price: Low to High' },
                { value: 'price_desc', label: 'Price: High to Low' },
              ].map(s => (
                <button
                  key={s.value}
                  className={`filter-btn ${sort === s.value ? 'active' : ''}`}
                  onClick={() => setParam('sort', s.value)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </aside>

          {/* Grid */}
          <main>
            {loading ? (
              <div className="loading-spinner"><div className="spinner" /></div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <p>No products found. Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="products-grid-main">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
