import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result.success) {
      navigate(result.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  const fillDemo = (email, password) => {
    setFormData({ email, password });
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-page-enter">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-4 text-amber-300 hover:text-amber-200">
            <Sparkles size={20} />
            <span className="font-display font-bold tracking-widest text-sm uppercase">DarshanEase</span>
          </Link>
          <h1 className="text-3xl font-display font-extrabold text-gold-gradient">
            Welcome Back
          </h1>
          <p className="text-sm text-emerald-200/75 mt-2">
            Sign in to manage your temple darshan passes
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="devotee@darshanease.com"
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />

            <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-amber-400/15 space-y-2">
            <p className="text-[11px] uppercase tracking-wider text-amber-300/75 font-semibold">
              Quick Demo Credentials
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('devotee@darshanease.com', 'User@123')}
                className="text-xs px-3 py-2 rounded-xl bg-emerald-950/70 border border-amber-400/20 hover:border-amber-400/50 text-ivory-100 text-left transition-colors"
              >
                <span className="font-semibold block text-amber-300">Devotee</span>
                <span className="text-[11px] text-emerald-200/70">devotee@darshanease.com</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@darshanease.com', 'Admin@123')}
                className="text-xs px-3 py-2 rounded-xl bg-emerald-950/70 border border-amber-400/20 hover:border-amber-400/50 text-ivory-100 text-left transition-colors"
              >
                <span className="font-semibold block text-amber-300">Admin</span>
                <span className="text-[11px] text-emerald-200/70">admin@darshanease.com</span>
              </button>
            </div>
          </div>
        </Card>

        <p className="text-center text-sm text-emerald-200/75">
          New to DarshanEase?{' '}
          <Link to="/register" className="font-semibold text-amber-300 hover:underline">
            Create a devotee account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
