import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Badge from '../components/Badge';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    password: '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfile(formData);
    setSaving(false);

    if (res.success) {
      setMessage('Profile updated successfully.');
      setFormData((prev) => ({ ...prev, password: '' }));
    } else {
      setError(res.message || 'Update failed.');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
            Account Preferences
          </p>
          <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
            My Profile
          </h1>
        </div>

        <Card>
          <div className="flex items-center space-x-4 pb-6 border-b border-amber-400/15 mb-6">
            <div className="h-16 w-16 rounded-full bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 text-2xl font-display font-bold">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-display font-bold text-ivory-100">{user?.name}</h3>
              <p className="text-xs text-emerald-200/75">{user?.email}</p>
              <Badge variant={user?.role === 'admin' ? 'primary' : 'success'} className="uppercase">
                {user?.role}
              </Badge>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {message && (
              <div className="bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs px-4 py-3 rounded-xl">
                {message}
              </div>
            )}
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} />
              <Input label="City" name="city" value={formData.city} onChange={handleChange} />
            </div>
            <Input
              label="New Password (Optional)"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Leave blank to keep current password"
            />

            <div className="pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
