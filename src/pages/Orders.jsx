import { useEffect, useState } from 'react';
import { Package, Clock } from 'lucide-react';
import api from '../utils/api';
import './Orders.css';

const STATUS_COLORS = {
  pending: '#f59e0b', processing: '#3b82f6',
  shipped: '#8b5cf6', delivered: '#16a34a', cancelled: '#dc2626'
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/myorders')
      .then(r => setOrders(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  if (orders.length === 0) return (
    <div className="no-orders">
      <div className="container">
        <div className="no-orders-inner card">
          <Package size={56} />
          <h2>No orders yet</h2>
          <p>Your order history will appear here.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="orders-page">
      <div className="container">
        <h1>My Orders</h1>
        {orders.map(order => (
          <div key={order._id} className="order-card card">
            <div className="order-header">
              <div>
                <p className="order-id">Order #{order._id.slice(-8).toUpperCase()}</p>
                <p className="order-date">
                  <Clock size={14} /> {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div className="order-right">
                <span className="order-status" style={{ background: STATUS_COLORS[order.status] + '20', color: STATUS_COLORS[order.status] }}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
                <p className="order-total">₹{order.totalAmount.toLocaleString()}</p>
              </div>
            </div>
            <div className="order-items">
              {order.items.map((item, i) => (
                <div key={i} className="order-item">
                  <img src={item.image} alt={item.name} onError={e => e.target.src = 'https://via.placeholder.com/50'} />
                  <div>
                    <p>{item.name}</p>
                    <span>Qty: {item.quantity} · ₹{item.price.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
