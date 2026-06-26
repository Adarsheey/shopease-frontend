import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Cart.css';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cart.length === 0) return (
    <div className="empty-cart">
      <div className="container">
        <div className="empty-cart-inner card">
          <ShoppingBag size={64} />
          <h2>Your cart is empty</h2>
          <p>Add products to your cart to see them here.</p>
          <Link to="/products" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );

  const handleCheckout = () => {
    if (!user) { navigate('/login?redirect=checkout'); return; }
    navigate('/checkout');
  };

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Shopping Cart <span>({cart.length} items)</span></h1>
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map(item => (
              <div key={item._id} className="cart-item card">
                <img
                  src={item.image || 'https://via.placeholder.com/100'}
                  alt={item.name}
                  onError={e => e.target.src = 'https://via.placeholder.com/100'}
                />
                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <span className="item-category">{item.category}</span>
                  <p className="item-price">₹{item.price.toLocaleString()}</p>
                </div>
                <div className="cart-item-actions">
                  <div className="qty-control">
                    <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
                  </div>
                  <p className="item-subtotal">₹{(item.price * item.quantity).toLocaleString()}</p>
                  <button className="remove-btn" onClick={() => removeFromCart(item._id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            <button className="clear-btn" onClick={clearCart}>Clear Cart</button>
          </div>

          <div className="cart-summary card">
            <h2>Order Summary</h2>
            <div className="summary-rows">
              {cart.map(i => (
                <div className="summary-row" key={i._id}>
                  <span>{i.name} × {i.quantity}</span>
                  <span>₹{(i.price * i.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="summary-divider" />
            <div className="summary-total">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
            <button className="btn-primary checkout-btn" onClick={handleCheckout}>
              Proceed to Checkout <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
