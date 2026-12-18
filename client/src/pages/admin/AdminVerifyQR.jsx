import React, { useState } from 'react';
import { QrCode, CheckCircle2, AlertTriangle, Users } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import bookingService from '../../services/bookingService';

const VERIFY_BADGE = {
  valid: { variant: 'success', text: 'VALID FOR ENTRY' },
  checked_in_now: { variant: 'success', text: 'CHECKED IN SUCCESSFULLY' },
  already_checked_in: { variant: 'info', text: 'ALREADY CHECKED IN' },
  cancelled: { variant: 'danger', text: 'BOOKING CANCELLED' },
  unpaid: { variant: 'warning', text: 'PAYMENT PENDING' },
};

const AdminVerifyQR = () => {
  const [lookup, setLookup] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const runVerification = async (checkIn = false) => {
    if (!lookup.trim()) {
      setError('Enter a Booking Reference (e.g. DE-20261217-TIR001) or paste QR payload.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await bookingService.verifyQrTicket({
        bookingRef: lookup.trim(),
        qrToken: lookup.trim(),
        checkIn
      });
      setResult(res.data);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerification(false);
  };

  const badge = result ? VERIFY_BADGE[result.verificationStatus] || VERIFY_BADGE.valid : null;
  const booking = result?.booking;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
            Temple Gate Security
          </p>
          <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
            Verify Digital QR Pass
          </h1>
          <p className="text-sm text-emerald-200/75 mt-1">
            Enter a booking reference number or scanned QR payload to validate and check in devotees.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                placeholder="e.g. DE-20261217-TIR001 or QR token JSON"
              />
              <Button type="submit" disabled={loading} className="shrink-0 gap-2">
                <QrCode size={16} />
                <span>{loading ? 'Checking...' : 'Verify Pass'}</span>
              </Button>
            </div>
          </form>
        </Card>

        {booking && (
          <Card title={`Pass ${booking.bookingRef}`} subtitle={`${booking.temple?.name} • ${booking.temple?.location}`}>
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge variant={badge.variant} className="text-sm px-4 py-1">
                  {badge.text}
                </Badge>
                {result.verificationStatus === 'valid' && (
                  <Button variant="success" onClick={() => runVerification(true)} disabled={loading} className="gap-2">
                    <CheckCircle2 size={16} />
                    <span>Confirm Gate Check-In</span>
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-amber-400/15">
                  <span className="text-amber-300/75 uppercase block">Darshan Date</span>
                  <span className="text-sm font-bold text-ivory-100">{booking.darshanDate}</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-amber-400/15">
                  <span className="text-amber-300/75 uppercase block">Time Slot</span>
                  <span className="text-sm font-bold text-ivory-100">{booking.timeSlot}</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-amber-400/15">
                  <span className="text-amber-300/75 uppercase block">Category</span>
                  <span className="text-sm font-bold text-ivory-100">{booking.categoryName}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2 flex items-center gap-1.5">
                  <Users size={14} /> Devotee List ({booking.ticketCount})
                </h4>
                <div className="space-y-2">
                  {booking.devotees.map((d, i) => (
                    <div
                      key={i}
                      className="flex flex-wrap justify-between gap-2 text-xs p-3 rounded-xl bg-emerald-950/60 border border-amber-400/15"
                    >
                      <span className="font-semibold text-ivory-100">
                        {i + 1}. {d.name} ({d.age} yrs, {d.gender})
                      </span>
                      <span className="font-mono text-amber-200">{d.idProofType}: {d.idProofNumber}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminVerifyQR;
