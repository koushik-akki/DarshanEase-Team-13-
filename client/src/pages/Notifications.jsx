import React, { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import notificationService from '../services/notificationService';

const TYPE_VARIANT = {
  booking: 'success',
  payment: 'primary',
  cancellation: 'warning',
  refund: 'info',
  system: 'secondary',
};

const Notifications = () => {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notificationService.getNotifications({ limit: 30 });
      setItems(res.data?.items || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkOne = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch {
      // ignore
    }
  };

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch {
      // ignore
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Booking &amp; Payment Alerts
            </p>
            <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
              Notifications ({unreadCount} Unread)
            </h1>
          </div>
          {unreadCount > 0 && (
            <Button size="sm" variant="outline" onClick={handleMarkAll} className="gap-1.5">
              <CheckCheck size={15} />
              <span>Mark All Read</span>
            </Button>
          )}
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <Loader size="lg" label="Loading Notifications..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You are all caught up"
            description="Booking confirmations, payment receipts, and refund alerts will show up here."
          />
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <div
                key={n._id}
                className={`glass rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                  !n.isRead ? 'border-amber-400/50 bg-emerald-900/45' : 'opacity-80'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={TYPE_VARIANT[n.type] || 'info'}>{n.type.toUpperCase()}</Badge>
                    {!n.isRead && <Badge variant="primary">NEW</Badge>}
                    <span className="text-xs text-emerald-200/60">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-amber-100">{n.title}</h3>
                  <p className="text-sm text-emerald-100/80 leading-relaxed">{n.message}</p>
                </div>
                {!n.isRead && (
                  <Button size="sm" variant="outline" onClick={() => handleMarkOne(n._id)} className="shrink-0">
                    Mark Read
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
