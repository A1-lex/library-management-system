import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  // where the user wanted to go before being redirected here
  const from = location.state?.from || '/';

  // one handler for all inputs, keyed by the input's name attribute
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        // Nest validation errors come back as an array of messages
        throw new Error(
          Array.isArray(data.message) ? data.message.join(', ') : data.message || 'Login failed'
        );
      }
      localStorage.setItem('token', data.access_token);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}
      <input name="email" type="email" placeholder="Email"
        value={form.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password"
        value={form.password} onChange={handleChange} required />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      <p>No account? <Link to="/register">Register</Link></p>
    </form>
  );
}