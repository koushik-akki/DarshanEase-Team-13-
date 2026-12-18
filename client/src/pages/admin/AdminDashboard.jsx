import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Ticket, IndianRupee, Users, RotateCcw, QrCode, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import adminService from '../../services/adminService';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await adminService.getStats();
        setStats(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load admin statistics.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <Loader size="lg" label="Loading Temple Analytics..." />
      </DashboardLayout>
    );
  }

  const counts = stats?.counts || {};
  const revenue = stats?.revenue || {};
  const breakdown = stats?.templeBreakdown || [];
  const maxTempleRev = Math.max(1, ...breakdown.map((b) => b.revenue || 0));

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Temple Operations &amp; Reports
            </p>
            <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
              Administrator Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/verify-qr">
              <Button size="sm" className="gap-1.5">
                <QrCode size={15} />
                <span>Verify QR Pass</span>
              </Button>
            </Link>
            <Link to="/admin/temples">
              <Button size="sm" variant="outline">Manage Temples</Button>
            </Link>
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Total Revenue', value: `INR ${revenue.totalRevenue || 0}`, sub: `Refunded: INR ${revenue.refundedAmount || 0}`, icon: IndianRupee, to: '/admin/payments' },
            { label: 'Total Bookings', value: counts.totalBookings || 0, sub: `${counts.confirmedBookings || 0} Confirmed • ${counts.checkedInBookings || 0} Checked-In`, icon: Ticket, to: '/admin/bookings' },
            { label: 'Pending Refunds', value: counts.pendingRefunds || 0, sub: `${counts.cancelledBookings || 0} Cancelled bookings`, icon: RotateCcw, to: '/admin/payments' },
            { label: 'Active Temples', value: counts.totalTemples || 0, sub: `${counts.totalSlots || 0} Darshan slots`, icon: Landmark, to: '/admin/temples' },
            { label: 'Registered Devotees', value: counts.totalUsers || 0, sub: 'Manage devotee access', icon: Users, to: '/admin/users' },
            { label: 'Gate Check-Ins', value: counts.checkedInBookings || 0, sub: 'Verified QR passes', icon: QrCode, to: '/admin/verify-qr' },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link key={kpi.label} to={kpi.to} className="glass rounded-2xl p-5 temple-card-3d block">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-300/80">
                      {kpi.label}
                    </p>
                    <p className="text-2xl md:text-3xl font-display font-bold text-ivory-50 mt-2">
                      {kpi.value}
                    </p>
                    <p className="text-xs text-emerald-200/70 mt-1">{kpi.sub}</p>
                  </div>
                  <div className="h-11 w-11 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
                    <Icon size={20} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Temple-Wise Revenue &amp; Bookings" subtitle="Confirmed and checked-in darshan performance">
            {breakdown.length === 0 ? (
              <p className="text-sm text-emerald-200/75 py-6 text-center">No confirmed temple revenue yet.</p>
            ) : (
              <div className="space-y-4">
                {breakdown.map((row) => {
                  const pct = Math.max(6, Math.round(((row.revenue || 0) / maxTempleRev) * 100));
                  return (
                    <div key={row._id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ivory-100">{row.templeName}</span>
                        <span className="text-amber-300 font-semibold">
                          INR {row.revenue} ({row.ticketsCount} tickets)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-emerald-950/80 overflow-hidden border border-amber-400/15">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card
            title="Recent Bookings"
            subtitle="Latest devotee reservations"
            footer={
              <Link to="/admin/bookings" className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1 hover:underline">
                <span>View all bookings</span>
                <ArrowRight size={13} />
              </Link>
            }
          >
            <div className="space-y-3">
              {(stats?.recentBookings || []).map((b) => (
                <div
                  key={b._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-950/60 border border-amber-400/15"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-bold text-amber-300">{b.bookingRef}</p>
                    <p className="text-sm font-semibold text-ivory-100 truncate">
                      {b.user?.name} &bull; {b.temple?.name}
                    </p>
                    <p className="text-xs text-emerald-200/70">{b.darshanDate} ({b.ticketCount} pax)</p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge variant={b.status === 'confirmed' ? 'success' : b.status === 'cancelled' ? 'danger' : 'warning'}>
                      {b.status.replace('_', ' ')}
                    </Badge>
                    <p className="text-xs font-semibold text-amber-200 mt-1">INR {b.totalAmount}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
