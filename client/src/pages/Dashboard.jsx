import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Ticket, QrCode, Bell, ArrowRight, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import templeService, { resolveTempleImage } from '../services/templeService';
import bookingService from '../services/bookingService';
import notificationService from '../services/notificationService';

const STATUS_VARIANT = {
  confirmed: 'success',
  checked_in: 'info',
  pending_payment: 'warning',
  cancelled: 'danger',
};

const Dashboard = () => {
  const { user } = useAuth();
  const [temples, setTemples] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [tRes, bRes, nRes] = await Promise.all([
          templeService.getTemples({ limit: 3, activeOnly: true }),
          bookingService.getMyBookings({ limit: 4 }),
          notificationService.getNotifications({ limit: 5 })
        ]);
        setTemples(tRes.data?.items || []);
        setBookings(bRes.data?.items || []);
        setUnreadCount(nRes.data?.unreadCount || 0);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed' || b.status === 'checked_in').length;
  const pendingCount = bookings.filter((b) => b.status === 'pending_payment').length;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Sacred Pilgrimage Home
            </p>
            <h1 className="text-3xl font-display font-extrabold text-ivory-50 mt-1">
              Namaste, <span className="text-gold-gradient">{user?.name}</span>
            </h1>
            <p className="text-sm text-emerald-200/75 mt-1">
              Reserve darshan slots, manage tickets, and download your QR passes effortlessly.
            </p>
          </div>
          <Link to="/temples">
            <Button className="gap-2">
              <span>Explore Temples</span>
              <ArrowRight size={16} />
            </Button>
          </Link>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <Loader size="lg" label="Loading Your Darshan Portal..." />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Active Passes', value: confirmedCount, icon: QrCode, to: '/bookings' },
                { label: 'Pending Payment', value: pendingCount, icon: Ticket, to: '/bookings' },
                { label: 'Featured Shrines', value: temples.length, icon: Landmark, to: '/temples' },
                { label: 'Unread Alerts', value: unreadCount, icon: Bell, to: '/notifications' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Link key={stat.label} to={stat.to} className="glass rounded-2xl p-5 temple-card-3d block">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-amber-300/75 font-semibold">
                          {stat.label}
                        </p>
                        <p className="text-3xl font-display font-bold text-ivory-50 mt-2">
                          {stat.value}
                        </p>
                      </div>
                      <div className="h-11 w-11 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center">
                        <Icon size={20} />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card
                  title="Recent Darshan Bookings"
                  subtitle="Quick access to your QR passes and payment actions"
                  footer={
                    <Link to="/bookings" className="text-xs font-semibold text-amber-300 hover:underline">
                      View all bookings &rarr;
                    </Link>
                  }
                >
                  {bookings.length === 0 ? (
                    <div className="text-center py-8 space-y-3">
                      <p className="text-sm text-emerald-200/75">
                        You have not booked any darshan tickets yet.
                      </p>
                      <Link to="/temples">
                        <Button size="sm">Book Your First Darshan</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bookings.map((b) => (
                        <div
                          key={b._id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-emerald-950/60 border border-amber-400/15"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs font-bold text-amber-300">{b.bookingRef}</span>
                              <Badge variant={STATUS_VARIANT[b.status] || 'info'}>
                                {b.status.replace('_', ' ').toUpperCase()}
                              </Badge>
                            </div>
                            <p className="font-semibold text-ivory-100">{b.temple?.name}</p>
                            <p className="text-xs text-emerald-200/75 flex items-center gap-2">
                              <Calendar size={12} />
                              <span>{b.darshanDate} • {b.timeSlot} • {b.ticketCount} Devotee(s)</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {(b.status === 'confirmed' || b.status === 'checked_in') && (
                              <Link to={`/tickets/${b._id}`}>
                                <Button size="sm" variant="primary" className="gap-1.5">
                                  <QrCode size={14} />
                                  <span>QR Pass</span>
                                </Button>
                              </Link>
                            )}
                            {b.status === 'pending_payment' && (
                              <Link to="/bookings">
                                <Button size="sm" variant="outline">Complete Pay</Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>

              <Card
                title="Featured Temples"
                subtitle="Popular pilgrimage destinations"
                footer={
                  <Link to="/temples" className="text-xs font-semibold text-amber-300 hover:underline">
                    Explore all temples &rarr;
                  </Link>
                }
              >
                <div className="space-y-3">
                  {temples.map((t) => (
                    <Link
                      key={t._id}
                      to={`/temples/${t._id}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-950/60 border border-amber-400/15 hover:border-amber-400/40 transition-colors"
                    >
                      <img
                        src={resolveTempleImage(t.image)}
                        alt={t.name}
                        className="h-14 w-16 rounded-lg object-cover border border-amber-400/20 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-amber-100 truncate">{t.name}</p>
                        <p className="text-xs text-emerald-200/70 flex items-center gap-1 truncate">
                          <MapPin size={11} />
                          <span>{t.location}, {t.state}</span>
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
