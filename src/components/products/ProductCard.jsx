import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <Link to={`/products/${product._id}`} className="product-card card">
      <div className="product-img-wrap">
        <img
          src={product.image || 'https://via.placeholder.com/300x300?text=Product'}
          alt={product.name}
          className="product-img"
          onError={(e) => { e.target.src = 'https://via.placeholder.com/300x300?text=Product'; }}
        />
        {product.featured && <span className="featured-badge">Featured</span>}
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-meta">
          <div className="product-rating">
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            <span>{product.rating?.toFixed(1)}</span>
          </div>
          <span className="product-stock">{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
        </div>
        <div className="product-footer">
          <span className="product-price">₹{product.price.toLocaleString()}</span>
          <button className="add-cart-btn" onClick={handleAdd} disabled={product.stock === 0}>
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
}
