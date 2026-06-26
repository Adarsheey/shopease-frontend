import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Package } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(r => setProduct(r.data))
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!product) return null;

  const handleAdd = () => {
    addToCart(product, qty);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="detail-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>

        <div className="detail-grid card">
          <div className="detail-img-wrap">
            <img
              src={product.image || 'https://via.placeholder.com/500'}
              alt={product.name}
              onError={e => e.target.src = 'https://via.placeholder.com/500'}
            />
          </div>

          <div className="detail-info">
            <span className="detail-category">{product.category}</span>
            <h1 className="detail-name">{product.name}</h1>

            <div className="detail-rating">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} fill={i < Math.round(product.rating) ? '#f59e0b' : 'none'} color="#f59e0b" />
              ))}
              <span>{product.rating?.toFixed(1)} rating</span>
            </div>

            <p className="detail-price">₹{product.price.toLocaleString()}</p>

            <p className="detail-desc">{product.description}</p>

            <div className="detail-stock">
              <Package size={16} />
              {product.stock > 0 ? <span className="in-stock">{product.stock} in stock</span> : <span className="out-stock">Out of stock</span>}
            </div>

            {product.stock > 0 && (
              <div className="detail-actions">
                <div className="qty-control">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
                </div>
                <button className="btn-primary add-to-cart-big" onClick={handleAdd}>
                  <ShoppingCart size={18} /> Add to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
