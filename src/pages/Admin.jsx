import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ShoppingBag, Users, TrendingUp, Plus, Pencil, Trash2, Database } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Admin.css';

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const EMPTY_PRODUCT = { name: '', description: '', price: '', category: '', image: '', stock: '' };

export default function Admin() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState(null); // null | 'add' | product object
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAdmin) { navigate('/'); return; }
    loadStats();
    loadProducts();
    loadOrders();
  }, []);

  const loadStats = () => api.get('/orders/admin/stats').then(r => setStats(r.data)).catch(console.error);
  const loadProducts = () => api.get('/products?limit=100').then(r => setProducts(r.data.products)).catch(console.error);
  const loadOrders = () => api.get('/orders').then(r => setOrders(r.data)).catch(console.error);

  const openModal = (product = null) => {
    setForm(product ? { ...product, price: product.price.toString(), stock: product.stock.toString() } : EMPTY_PRODUCT);
    setModal(product || 'add');
  };

  const saveProduct = async () => {
    setSaving(true);
    try {
      if (modal === 'add') {
        await api.post('/products', { ...form, price: +form.price, stock: +form.stock });
        toast.success('Product added!');
      } else {
        await api.put(`/products/${modal._id}`, { ...form, price: +form.price, stock: +form.stock });
        toast.success('Product updated!');
      }
      setModal(null);
      loadProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving product'); }
    finally { setSaving(false); }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Product deleted');
    loadProducts();
  };

  const updateStatus = async (orderId, status) => {
    await api.put(`/orders/${orderId}/status`, { status });
    toast.success('Status updated');
    loadOrders();
    loadStats();
  };

  const seedProducts = async () => {
    try {
      await api.post('/products/seed/products');
      toast.success('Sample products seeded!');
      loadProducts();
      loadStats();
    } catch (err) { toast.error('Seeding failed'); }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <button className="btn-outline seed-btn" onClick={seedProducts}>
            <Database size={16} /> Seed Sample Products
          </button>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {['dashboard', 'products', 'orders'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Dashboard */}
        {tab === 'dashboard' && stats && (
          <div>
            <div className="stats-grid">
              {[
                { label: 'Total Orders', value: stats.totalOrders, icon: <ShoppingBag size={22} />, color: '#3b82f6' },
                { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: <TrendingUp size={22} />, color: '#16a34a' },
                { label: 'Products', value: products.length, icon: <Package size={22} />, color: '#8b5cf6' },
                { label: 'Pending Orders', value: stats.statusBreakdown.find(s => s._id === 'pending')?.count || 0, icon: <Users size={22} />, color: '#f59e0b' },
              ].map(s => (
                <div className="stat-card card" key={s.label}>
                  <div className="stat-icon" style={{ background: s.color + '15', color: s.color }}>{s.icon}</div>
                  <div>
                    <p className="stat-value">{s.value}</p>
                    <p className="stat-label">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="recent-orders card">
              <h2>Recent Orders</h2>
              <table className="admin-table">
                <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {(stats.recentOrders || []).map(o => (
                    <tr key={o._id}>
                      <td>#{o._id.slice(-8).toUpperCase()}</td>
                      <td>{o.user?.name || 'N/A'}</td>
                      <td>₹{o.totalAmount.toLocaleString()}</td>
                      <td><span className={`status-badge status-${o.status}`}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Products */}
        {tab === 'products' && (
          <div>
            <div className="tab-actions">
              <h2>{products.length} Products</h2>
              <button className="btn-primary" onClick={() => openModal()}>
                <Plus size={16} /> Add Product
              </button>
            </div>
            <div className="admin-table-wrap card">
              <table className="admin-table">
                <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p._id}>
                      <td><img src={p.image} alt="" className="table-img" onError={e => e.target.src='https://via.placeholder.com/40'} /></td>
                      <td><strong>{p.name}</strong></td>
                      <td>{p.category}</td>
                      <td>₹{p.price.toLocaleString()}</td>
                      <td><span className={p.stock > 0 ? 'in-stock' : 'out-stock'}>{p.stock}</span></td>
                      <td>
                        <div className="action-btns">
                          <button className="edit-btn" onClick={() => openModal(p)}><Pencil size={15} /></button>
                          <button className="del-btn" onClick={() => deleteProduct(p._id)}><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders */}
        {tab === 'orders' && (
          <div className="admin-table-wrap card">
            <table className="admin-table">
              <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id}>
                    <td>#{o._id.slice(-8).toUpperCase()}</td>
                    <td>{o.user?.name || 'N/A'}<br /><small>{o.user?.email}</small></td>
                    <td>{o.items.length} items</td>
                    <td>₹{o.totalAmount.toLocaleString()}</td>
                    <td>
                      <select
                        value={o.status}
                        onChange={e => updateStatus(o._id, e.target.value)}
                        className={`status-select status-${o.status}`}
                      >
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {modal !== null && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal card" onClick={e => e.stopPropagation()}>
            <h2>{modal === 'add' ? 'Add Product' : 'Edit Product'}</h2>
            <div className="modal-form">
              {[
                { key: 'name', label: 'Name', type: 'text' },
                { key: 'category', label: 'Category', type: 'text' },
                { key: 'price', label: 'Price (₹)', type: 'number' },
                { key: 'stock', label: 'Stock', type: 'number' },
                { key: 'image', label: 'Image URL', type: 'text' },
              ].map(f => (
                <div className="modal-field" key={f.key}>
                  <label>{f.label}</label>
                  <input type={f.type} value={form[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                </div>
              ))}
              <div className="modal-field full">
                <label>Description</label>
                <textarea rows={3} value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-outline" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={saveProduct} disabled={saving}>
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
