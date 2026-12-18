import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, CreditCard, XCircle, Ticket } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import MockPaymentModal from '../components/MockPaymentModal';
import bookingService from '../services/bookingService';

const STATUS_VARIANT = {
  confirmed: 'success',
  checked_in: 'info',
  pending_payment: 'warning',
  cancelled: 'danger',
};

const PAY_VARIANT = {
  paid: 'success',
  pending: 'warning',
  failed: 'danger',
  refund_requested: 'warning',
  refunded: 'info',
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [payBooking, setPayBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingService.getMyBookings({
        search,
        status: statusFilter,
        page,
        limit: 8
      });
      setBookings(res.data?.items || []);
      setPages(res.data?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await bookingService.cancelBooking(cancelTarget._id, 'Cancelled by devotee');
      setFeedback(`Booking ${cancelTarget.bookingRef} cancelled successfully.`);
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel booking.');
      setCancelTarget(null);
    }
  };

  const handlePaymentComplete = ({ payment }) => {
    setPayBooking(null);
    if (payment?.status === 'success') {
      setFeedback(`Payment successful (${payment.transactionId}). Your QR pass is ready!`);
    } else {
      setError('Payment failed. You can retry payment anytime before the darshan slot.');
    }
    fetchBookings();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Pilgrimage History
            </p>
            <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
              My Darshan Bookings
            </h1>
          </div>
          <Link to="/temples">
            <Button size="sm">Book New Darshan</Button>
          </Link>
        </div>

        <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <SearchBar
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by booking ref or category..."
            className="md:col-span-2"
          />
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'pending_payment', label: 'Pending Payment' },
              { value: 'checked_in', label: 'Checked In' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            placeholder="All Statuses"
          />
        </div>

        {feedback && (
          <div className="bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-sm px-4 py-3 rounded-xl">
            {feedback}
          </div>
        )}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <Loader size="lg" label="Loading Booking History..." />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="No bookings found"
            description="Explore our sacred temples and reserve your darshan slot online."
            actionText="Explore Temples"
            onAction={() => (window.location.href = '/temples')}
          />
        ) : (
          <>
            <Table
              headers={['Reference', 'Temple & Schedule', 'Category', 'Devotees', 'Amount', 'Status', 'Actions']}
              data={bookings}
              renderRow={(b) => (
                <tr key={b._id} className="hover:bg-emerald-900/30 transition-colors">
                  <td className="px-5 py-4 whitespace-nowrap font-mono text-xs font-bold text-amber-300">
                    {b.bookingRef}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-ivory-100">{b.temple?.name}</p>
                    <p className="text-xs text-emerald-200/75">{b.darshanDate} • {b.timeSlot}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{b.categoryName}</td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{b.ticketCount}</td>
                  <td className="px-5 py-4 text-xs font-semibold text-amber-200">
                    {b.totalAmount === 0 ? 'FREE' : `INR ${b.totalAmount}`}
                    <div className="mt-1">
                      <Badge variant={PAY_VARIANT[b.paymentStatus] || 'info'}>
                        {b.paymentStatus.replace('_', ' ')}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <Badge variant={STATUS_VARIANT[b.status] || 'info'}>
                      {b.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {(b.status === 'confirmed' || b.status === 'checked_in') && (
                        <Link to={`/tickets/${b._id}`}>
                          <Button size="sm" variant="primary" className="gap-1">
                            <QrCode size={13} />
                            <span>Ticket</span>
                          </Button>
                        </Link>
                      )}
                      {b.status === 'pending_payment' && (
                        <Button size="sm" variant="primary" onClick={() => setPayBooking(b)} className="gap-1">
                          <CreditCard size={13} />
                          <span>{b.paymentStatus === 'failed' ? 'Retry Pay' : 'Pay Now'}</span>
                        </Button>
                      )}
                      {(b.status === 'confirmed' || b.status === 'pending_payment') && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setCancelTarget(b)}
                          className="gap-1"
                        >
                          <XCircle size={13} />
                          <span>Cancel</span>
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            />
            <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <MockPaymentModal
        isOpen={!!payBooking}
        onClose={() => setPayBooking(null)}
        booking={payBooking}
        onPaymentComplete={handlePaymentComplete}
      />

      <ConfirmDialog
        isOpen={!!cancelTarget}
        title="Cancel Darshan Booking?"
        message={`Are you sure you want to cancel booking ${cancelTarget?.bookingRef}? Seats will be released immediately${
          cancelTarget?.paymentStatus === 'paid' && cancelTarget?.totalAmount > 0
            ? ' and a refund request will be submitted to the temple administrator.'
            : '.'
        }`}
        confirmText="Yes, Cancel Booking"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
};

export default MyBookings;
