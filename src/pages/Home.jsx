import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RefreshCw, Headphones } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/products/ProductCard';
import './Home.css';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products?limit=4')
      .then(r => setFeatured(r.data.products))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <span className="hero-eyebrow">New Season, New Deals</span>
            <h1 className="hero-title">
              Shop the <span className="accent">Best</span> Products Online
            </h1>
            <p className="hero-desc">
              Discover thousands of products across electronics, fashion, sports & more — delivered fast to your door.
            </p>
            <div className="hero-cta">
              <Link to="/products" className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
                Shop Now <ArrowRight size={18} style={{ display: 'inline', marginLeft: '0.4rem' }} />
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-img-grid">
              <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300" alt="" />
              <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300" alt="" />
              <img src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300" alt="" />
              <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300" alt="" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container features-grid">
          {[
            { icon: <Truck size={28} />, title: 'Fast Delivery', desc: 'Orders delivered within 2-5 business days' },
            { icon: <ShieldCheck size={28} />, title: 'Secure Payments', desc: '100% secure & encrypted transactions' },
            { icon: <RefreshCw size={28} />, title: 'Easy Returns', desc: '30-day hassle-free return policy' },
            { icon: <Headphones size={28} />, title: '24/7 Support', desc: 'Round-the-clock customer assistance' },
          ].map((f, i) => (
            <div className="feature-item card" key={i}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Products</h2>
            <Link to="/products" className="view-all">View all <ArrowRight size={16} /></Link>
          </div>
          {loading ? (
            <div className="loading-spinner"><div className="spinner" /></div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="categories-grid">
            {[
              { name: 'Electronics', img: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=300' },
              { name: 'Sports', img: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=300' },
              { name: 'Clothing', img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300' },
              { name: 'Kitchen', img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300' },
            ].map(c => (
              <Link to={`/products?category=${c.name}`} key={c.name} className="category-card">
                <img src={c.img} alt={c.name} />
                <div className="category-overlay">
                  <span>{c.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
