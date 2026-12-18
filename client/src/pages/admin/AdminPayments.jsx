import React, { useEffect, useState, useCallback } from 'react';
import { RotateCcw, CreditCard } from 'lucide-react';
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
import paymentService from '../../services/paymentService';

const PAY_BADGE = {
  success: 'success',
  failed: 'danger',
  refund_pending: 'warning',
  refunded: 'info',
};

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [refundTarget, setRefundTarget] = useState(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await paymentService.getAllPayments({
        search,
        status: statusFilter,
        page,
        limit: 12
      });
      setPayments(res.data?.items || []);
      setPages(res.data?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payment records.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    try {
      const res = await paymentService.processRefund(refundTarget._id);
      setFeedback(`Refund processed (${res.data?.refundTransactionId}) for INR ${refundTarget.amount}.`);
      setRefundTarget(null);
      fetchPayments();
    } catch (err) {
      setError(err.response?.data?.message || 'Refund failed.');
      setRefundTarget(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
            Financial Ledger
          </p>
          <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
            Payments &amp; Refunds
          </h1>
        </div>

        <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <SearchBar
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search transaction ID or order ID..."
            className="md:col-span-2"
          />
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'refund_pending', label: 'Refund Pending' },
              { value: 'success', label: 'Success' },
              { value: 'refunded', label: 'Refunded' },
              { value: 'failed', label: 'Failed' },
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
          <Loader size="lg" label="Loading Financial Records..." />
        ) : payments.length === 0 ? (
          <EmptyState icon={CreditCard} title="No payment transactions found" />
        ) : (
          <>
            <Table
              headers={['Transaction', 'Devotee', 'Booking / Temple', 'Method', 'Amount', 'Status', 'Action']}
              data={payments}
              renderRow={(p) => (
                <tr key={p._id} className="hover:bg-emerald-900/30 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-amber-300">
                    {p.transactionId}
                    {p.refundTransactionId && (
                      <div className="text-[11px] text-teal-300 mt-0.5">Ref: {p.refundTransactionId}</div>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-ivory-100">{p.user?.name}</p>
                    <p className="text-xs text-emerald-200/70">{p.user?.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-mono text-xs text-ivory-100">{p.booking?.bookingRef || '-'}</p>
                    <p className="text-xs text-emerald-200/75">{p.temple?.name || '-'}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{p.method}</td>
                  <td className="px-5 py-4 text-xs font-semibold text-amber-200">INR {p.amount}</td>
                  <td className="px-5 py-4">
                    <Badge variant={PAY_BADGE[p.status] || 'info'}>
                      {p.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {p.status === 'refund_pending' && (
                      <Button size="sm" variant="primary" onClick={() => setRefundTarget(p)} className="gap-1">
                        <RotateCcw size={13} />
                        <span>Approve Refund</span>
                      </Button>
                    )}
                  </td>
                </tr>
              )}
            />
            <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!refundTarget}
        title="Process Refund?"
        message={`Approve refund of INR ${refundTarget?.amount} for transaction ${refundTarget?.transactionId}?`}
        confirmText="Process Refund"
        variant="primary"
        onConfirm={handleRefund}
        onCancel={() => setRefundTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminPayments;
