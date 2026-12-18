import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, XCircle, Ticket } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import SearchBar from '../../components/SearchBar';
import Select from '../../components/Select';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import bookingService from '../../services/bookingService';

const STATUS_BADGE = {
  confirmed: 'success',
  checked_in: 'info',
  pending_payment: 'warning',
  cancelled: 'danger',
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingService.getAllBookings({
        search,
        status: statusFilter,
        page,
        limit: 12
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

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await bookingService.cancelBooking(cancelTarget._id, 'Cancelled by administrator');
      setFeedback(`Booking ${cancelTarget.bookingRef} cancelled.`);
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel booking.');
      setCancelTarget(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
            Reservation Oversight
          </p>
          <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
            All Darshan Bookings
          </h1>
        </div>

        <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <SearchBar
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by booking ref..."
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
              { value: 'checked_in', label: 'Checked In' },
              { value: 'pending_payment', label: 'Pending Payment' },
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
          <Loader size="lg" label="Loading All Bookings..." />
        ) : bookings.length === 0 ? (
          <EmptyState icon={Ticket} title="No bookings match your filters" />
        ) : (
          <>
            <Table
              headers={['Ref', 'Devotee', 'Temple & Slot', 'Category', 'Amount', 'Status', 'Actions']}
              data={bookings}
              renderRow={(b) => (
                <tr key={b._id} className="hover:bg-emerald-900/30 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs font-bold text-amber-300">{b.bookingRef}</td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-ivory-100">{b.user?.name}</p>
                    <p className="text-xs text-emerald-200/70">{b.user?.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-ivory-100">{b.temple?.name}</p>
                    <p className="text-xs text-emerald-200/75">{b.darshanDate} • {b.timeSlot}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-ivory-200">
                    {b.categoryName} ({b.ticketCount})
                  </td>
                  <td className="px-5 py-4 text-xs font-semibold text-amber-200">
                    INR {b.totalAmount}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={STATUS_BADGE[b.status] || 'info'}>
                      {b.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Link to={`/tickets/${b._id}`}>
                        <Button size="sm" variant="outline" className="gap-1">
                          <QrCode size={13} />
                          <span>Pass</span>
                        </Button>
                      </Link>
                      {(b.status === 'confirmed' || b.status === 'pending_payment') && (
                        <Button size="sm" variant="danger" onClick={() => setCancelTarget(b)}>
                          <XCircle size={13} />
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

      <ConfirmDialog
        isOpen={!!cancelTarget}
        title="Cancel Devotee Booking?"
        message={`Cancel booking ${cancelTarget?.bookingRef} and release seats back to the slot?`}
        confirmText="Cancel Booking"
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminBookings;
