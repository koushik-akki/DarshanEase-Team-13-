import React, { useState } from 'react';
import { CreditCard, Smartphone, Building2, ShieldCheck, AlertCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import paymentService from '../services/paymentService';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone },
  { id: 'Debit Card', label: 'Debit Card', icon: CreditCard },
  { id: 'Credit Card', label: 'Credit Card', icon: CreditCard },
  { id: 'NetBanking', label: 'NetBanking', icon: Building2 },
];

const MockPaymentModal = ({ isOpen, onClose, booking, onPaymentComplete }) => {
  const [method, setMethod] = useState('UPI');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!booking) return null;

  const handlePay = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await paymentService.processMockPayment({
        bookingId: booking._id,
        method,
        simulateFailure
      });
      onPaymentComplete(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="DarshanEase Checkout (Simulated Gateway)" size="md">
      <div className="space-y-5">
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-amber-400/25 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-amber-300/75">Booking Reference</p>
            <p className="font-mono font-bold text-ivory-100">{booking.bookingRef}</p>
            <p className="text-xs text-emerald-200/75 mt-0.5">
              {booking.temple?.name} • {booking.ticketCount} Devotee(s)
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider text-amber-300/75">Payable</p>
            <p className="text-2xl font-display font-bold text-amber-300">
              INR {booking.totalAmount}
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-200/80 mb-2">
            Select Payment Method
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PAYMENT_METHODS.map((item) => {
              const Icon = item.icon;
              const selected = method === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setMethod(item.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                    selected
                      ? 'bg-amber-400/15 border-amber-400 text-amber-200'
                      : 'bg-emerald-950/50 border-amber-400/15 text-ivory-200/80 hover:border-amber-400/40'
                  }`}
                >
                  <Icon size={16} className="shrink-0 text-amber-300" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-950/50 border border-amber-400/15 cursor-pointer text-xs text-emerald-200/85">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="rounded border-amber-400/40 bg-emerald-950 text-amber-400 focus:ring-amber-400"
          />
          <span>Simulate bank/UPI payment failure (for testing failed-payment & retry flow)</span>
        </label>

        <div className="flex items-center justify-between pt-2 border-t border-amber-400/15">
          <div className="flex items-center gap-1.5 text-xs text-emerald-200/70">
            <ShieldCheck size={15} className="text-emerald-400" />
            <span>Mock Gateway • Safe Test Mode</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
              Pay Later
            </Button>
            <Button variant="primary" size="sm" onClick={handlePay} disabled={submitting}>
              {submitting ? 'Processing...' : simulateFailure ? 'Simulate Failure' : `Pay INR ${booking.totalAmount}`}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default MockPaymentModal;
