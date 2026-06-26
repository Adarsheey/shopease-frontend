import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Checkout.css';

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ street: '', city: '', state: '', zip: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const items = cart.map(i => ({
        product: i._id, name: i.name, image: i.image, price: i.price, quantity: i.quantity
      }));
      await api.post('/orders', {
        items, shippingAddress: form,
        paymentMethod: 'COD', totalAmount: total
      });
      clearCart();
      setDone(true);
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally { setLoading(false); }
  };

  if (done) return (
    <div className="checkout-done">
      <div className="container">
        <div className="done-card card">
          <CheckCircle size={64} color="#16a34a" />
          <h2>Order Placed!</h2>
          <p>Thank you for your order. We'll get it delivered soon.</p>
          <div className="done-actions">
            <button className="btn-primary" onClick={() => navigate('/orders')}>View My Orders</button>
            <button className="btn-outline" onClick={() => navigate('/products')}>Continue Shopping</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="checkout-page">
      <div className="container">
        <h1>Checkout</h1>
        <div className="checkout-grid">
          <form onSubmit={handleSubmit} className="checkout-form card">
            <h2>Shipping Address</h2>
            {[
              { key: 'street', label: 'Street Address', placeholder: '123 Main St' },
              { key: 'city', label: 'City', placeholder: 'Mumbai' },
              { key: 'state', label: 'State', placeholder: 'Maharashtra' },
              { key: 'zip', label: 'PIN Code', placeholder: '400001' },
            ].map(f => (
              <div className="co-input" key={f.key}>
                <label>{f.label}</label>
                <input type="text" placeholder={f.placeholder} required
                  value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              </div>
            ))}
            <div className="payment-method">
              <h3>Payment Method</h3>
              <div className="payment-option active">
                <input type="radio" defaultChecked readOnly /> Cash on Delivery (COD)
              </div>
            </div>
            <button type="submit" className="btn-primary place-order-btn" disabled={loading}>
              {loading ? 'Placing Order...' : `Place Order — ₹${total.toLocaleString()}`}
            </button>
          </form>

          <div className="order-review card">
            <h2>Order Review</h2>
            {cart.map(i => (
              <div className="review-item" key={i._id}>
                <img src={i.image} alt={i.name} onError={e => e.target.src = 'https://via.placeholder.com/60'} />
                <div className="review-item-info">
                  <p>{i.name}</p>
                  <span>Qty: {i.quantity}</span>
                </div>
                <strong>₹{(i.price * i.quantity).toLocaleString()}</strong>
              </div>
            ))}
            <div className="review-total">
              <span>Total</span>
              <strong>₹{total.toLocaleString()}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
