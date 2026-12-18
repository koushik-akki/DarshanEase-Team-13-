import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { Download, ArrowLeft, MapPin, Calendar, Clock, ShieldCheck, Users } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import bookingService from '../services/bookingService';

const TicketView = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTicket = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await bookingService.getBookingById(id);
        const b = res.data;
        setBooking(b);

        const payload = JSON.stringify({
          bookingRef: b.bookingRef,
          qrToken: b.qrToken
        });
        const dataUrl = await QRCode.toDataURL(payload, {
          width: 260,
          margin: 2,
          color: { dark: '#022c22', light: '#faf6ee' }
        });
        setQrDataUrl(dataUrl);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load digital QR ticket.');
      } finally {
        setLoading(false);
      }
    };
    loadTicket();
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!booking || !qrDataUrl) return;
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();

    // Emerald & Gold Header Band
    doc.setFillColor(2, 44, 34);
    doc.rect(0, 0, 210, 38, 'F');
    doc.setTextColor(212, 175, 55);
    doc.setFontSize(20);
    doc.text('DARSHANEASE - DIGITAL DARSHAN PASS', 15, 18);
    doc.setTextColor(250, 246, 238);
    doc.setFontSize(10);
    doc.text(`Booking Reference: ${booking.bookingRef}`, 15, 29);

    // Temple & Slot Details
    doc.setTextColor(2, 44, 34);
    doc.setFontSize(14);
    doc.text(booking.temple?.name || 'Temple', 15, 52);
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text(`Location: ${booking.temple?.location}, ${booking.temple?.state}`, 15, 60);
    doc.text(`Darshan Date: ${booking.darshanDate}`, 15, 68);
    doc.text(`Time Slot: ${booking.timeSlot}`, 15, 76);
    doc.text(`Category: ${booking.categoryName}`, 15, 84);
    doc.text(`Tickets: ${booking.ticketCount} Devotee(s)`, 15, 92);
    doc.text(`Amount Paid: ${booking.totalAmount === 0 ? 'FREE DARSHAN' : `INR ${booking.totalAmount}`}`, 15, 100);
    doc.text(`Pass Status: ${booking.status.toUpperCase()}`, 15, 108);

    // QR Image
    doc.addImage(qrDataUrl, 'PNG', 142, 46, 52, 52);
    doc.setFontSize(8);
    doc.text('Present QR at Temple Gate', 148, 103);

    // Devotees Section
    doc.setDrawColor(212, 175, 55);
    doc.line(15, 118, 195, 118);
    doc.setFontSize(12);
    doc.setTextColor(2, 44, 34);
    doc.text('Registered Devotees', 15, 128);

    let y = 138;
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    booking.devotees.forEach((d, index) => {
      doc.text(
        `${index + 1}. ${d.name}  |  Age: ${d.age} (${d.gender})  |  ${d.idProofType}: ${d.idProofNumber}`,
        15,
        y
      );
      y += 9;
    });

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Dress Code: ${booking.temple?.dressCode || 'Traditional attire'}`, 15, y + 10);
    doc.text('Carry original photo ID proof matching the details above.', 15, y + 17);

    doc.save(`${booking.bookingRef}-DarshanEase-Ticket.pdf`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Loader size="lg" label="Generating Sacred QR Pass..." />
      </DashboardLayout>
    );
  }

  if (error || !booking) {
    return (
      <DashboardLayout>
        <EmptyState
          title="Ticket unavailable"
          description={error || 'Booking record could not be found.'}
          actionText="Back to Bookings"
          onAction={() => (window.location.href = '/bookings')}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link to="/bookings" className="inline-flex items-center gap-2 text-sm text-amber-300 hover:underline">
            <ArrowLeft size={16} />
            <span>Back to My Bookings</span>
          </Link>

          <Button onClick={handleDownloadPdf} className="gap-2">
            <Download size={16} />
            <span>Download PDF Pass</span>
          </Button>
        </div>

        <div className="glass rounded-3xl overflow-hidden border border-amber-400/35 shadow-2xl">
          <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 border-b border-amber-400/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300">
                DarshanEase Official E-Pass
              </p>
              <h1 className="text-2xl font-display font-extrabold text-ivory-50 mt-1">
                {booking.temple?.name}
              </h1>
              <p className="text-xs text-emerald-200/80 flex items-center gap-1.5 mt-1">
                <MapPin size={13} className="text-amber-300" />
                <span>{booking.temple?.location}, {booking.temple?.state}</span>
              </p>
            </div>
            <div className="text-left sm:text-right space-y-1">
              <p className="text-xs text-amber-300/80 uppercase tracking-wider">Booking Ref</p>
              <p className="font-mono font-bold text-lg text-amber-200">{booking.bookingRef}</p>
              <Badge variant={booking.status === 'confirmed' ? 'success' : booking.status === 'checked_in' ? 'info' : 'danger'}>
                {booking.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
          </div>

          <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-amber-400/15">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300/75 flex items-center gap-1">
                    <Calendar size={12} /> Date
                  </p>
                  <p className="text-sm font-bold text-ivory-100 mt-1">{booking.darshanDate}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-amber-400/15">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300/75 flex items-center gap-1">
                    <Clock size={12} /> Time Slot
                  </p>
                  <p className="text-sm font-bold text-ivory-100 mt-1">{booking.timeSlot}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-amber-400/15">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300/75">Category</p>
                  <p className="text-sm font-bold text-ivory-100 mt-1">{booking.categoryName}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-amber-400/15">
                  <p className="text-[11px] uppercase tracking-wider text-amber-300/75">Amount</p>
                  <p className="text-sm font-bold text-amber-300 mt-1">
                    {booking.totalAmount === 0 ? 'FREE DARSHAN' : `INR ${booking.totalAmount}`}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2 flex items-center gap-1.5">
                  <Users size={14} /> Devotee Manifest ({booking.ticketCount})
                </h3>
                <div className="space-y-2">
                  {booking.devotees.map((d, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs p-3 rounded-xl bg-emerald-950/60 border border-amber-400/15"
                    >
                      <span className="font-semibold text-ivory-100">
                        {idx + 1}. {d.name} ({d.age} yrs, {d.gender})
                      </span>
                      <span className="font-mono text-amber-200/85">
                        {d.idProofType}: {d.idProofNumber}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center p-5 rounded-2xl glass-ivory text-center space-y-3">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt={`QR Code for ${booking.bookingRef}`}
                  className="w-44 h-44 rounded-xl border border-amber-500/40"
                />
              )}
              <div className="space-y-1">
                <p className="text-xs font-bold text-emerald-950 flex items-center justify-center gap-1">
                  <ShieldCheck size={14} className="text-emerald-700" />
                  <span>Gate Verification QR</span>
                </p>
                <p className="text-[11px] font-mono text-emerald-900/80">{booking.bookingRef}</p>
              </div>
            </div>
          </div>

          <div className="bg-emerald-950/70 border-t border-amber-400/20 px-6 py-3.5 text-xs text-emerald-200/80 flex flex-wrap justify-between gap-2">
            <span>Dress Code: {booking.temple?.dressCode || 'Traditional Indian attire'}</span>
            <span>Arrive 30 mins before slot with valid photo ID.</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TicketView;
