import React, { useEffect, useState, useCallback } from 'react';
import { CreditCard } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Select from '../components/Select';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import paymentService from '../services/paymentService';

const PAY_BADGE = {
  success: 'success',
  failed: 'danger',
  refund_pending: 'warning',
  refunded: 'info',
};

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await paymentService.getMyPayments({ status: statusFilter, page, limit: 10 });
      setPayments(res.data?.items || []);
      setPages(res.data?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payment history.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Transactions &amp; Refunds
            </p>
            <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
              Payment History
            </h1>
          </div>
          <div className="w-full sm:w-56">
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'success', label: 'Success' },
                { value: 'failed', label: 'Failed' },
                { value: 'refund_pending', label: 'Refund Pending' },
                { value: 'refunded', label: 'Refunded' },
              ]}
              placeholder="All Payments"
            />
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <Loader size="lg" label="Loading Transactions..." />
        ) : payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payment transactions yet"
            description="Your darshan ticket payments and refund updates will appear here."
          />
        ) : (
          <>
            <Table
              headers={['Transaction ID', 'Booking', 'Temple', 'Method', 'Amount', 'Status', 'Date']}
              data={payments}
              renderRow={(p) => (
                <tr key={p._id} className="hover:bg-emerald-900/30 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-amber-300">
                    {p.transactionId}
                    {p.refundTransactionId && (
                      <div className="text-[11px] text-teal-300 mt-0.5">Ref: {p.refundTransactionId}</div>
                    )}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-ivory-100">{p.booking?.bookingRef || '-'}</td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{p.temple?.name || '-'}</td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{p.method}</td>
                  <td className="px-5 py-4 text-xs font-semibold text-amber-200">INR {p.amount}</td>
                  <td className="px-5 py-4">
                    <Badge variant={PAY_BADGE[p.status] || 'info'}>
                      {p.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-xs text-emerald-200/75">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              )}
            />
            <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PaymentHistory;
