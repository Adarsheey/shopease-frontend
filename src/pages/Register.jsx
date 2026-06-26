import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data);
      toast.success('Account created!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <h1>Create account</h1>
          <p>Join ShopEase today — it's free!</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {[
            { label: 'Full Name', key: 'name', type: 'text', placeholder: 'John Doe', icon: <User size={17} /> },
            { label: 'Email', key: 'email', type: 'email', placeholder: 'you@example.com', icon: <Mail size={17} /> },
            { label: 'Password', key: 'password', type: 'password', placeholder: 'Min 6 characters', icon: <Lock size={17} /> },
          ].map(f => (
            <div className="input-group" key={f.key}>
              <label>{f.label}</label>
              <div className="input-wrap">
                {f.icon}
                <input type={f.type} placeholder={f.placeholder} required
                  value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              </div>
            </div>
          ))}

          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
