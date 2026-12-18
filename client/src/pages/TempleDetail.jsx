import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Clock, Sparkles, Plus, Trash2, ArrowLeft, Users, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Input from '../components/Input';
import Select from '../components/Select';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import MockPaymentModal from '../components/MockPaymentModal';
import templeService, { resolveTempleImage } from '../services/templeService';
import slotService from '../services/slotService';
import bookingService from '../services/bookingService';
import { useAuth } from '../context/AuthContext';

const todayStr = () => new Date().toISOString().slice(0, 10);

const createEmptyDevotee = (name = '') => ({
  name,
  age: '',
  gender: 'Male',
  idProofType: 'Aadhaar',
  idProofNumber: ''
});

const TempleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [temple, setTemple] = useState(null);
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [devotees, setDevotees] = useState([createEmptyDevotee(user?.name || '')]);

  const [loadingTemple, setLoadingTemple] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');

  const [pendingBooking, setPendingBooking] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  useEffect(() => {
    const loadTemple = async () => {
      setLoadingTemple(true);
      setError('');
      try {
        const res = await templeService.getTempleById(id);
        setTemple(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load temple details.');
      } finally {
        setLoadingTemple(false);
      }
    };
    loadTemple();
  }, [id]);

  const loadSlots = useCallback(async () => {
    setLoadingSlots(true);
    try {
      const res = await slotService.getSlots({ temple: id, date: selectedDate, limit: 50 });
      setSlots(res.data?.items || []);
      setSelectedSlot(null);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [id, selectedDate]);

  useEffect(() => {
    if (id && selectedDate) {
      loadSlots();
    }
  }, [id, selectedDate, loadSlots]);

  const handleDevoteeChange = (idx, field, value) => {
    setDevotees((prev) => prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d)));
    setBookingError('');
  };

  const addDevotee = () => {
    if (devotees.length >= 10) return;
    setDevotees((prev) => [...prev, createEmptyDevotee('')]);
  };

  const removeDevotee = (idx) => {
    if (devotees.length <= 1) return;
    setDevotees((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setBookingError('Please choose an available darshan time slot first.');
      return;
    }

    for (let i = 0; i < devotees.length; i += 1) {
      const d = devotees[i];
      if (!d.name.trim() || !d.age || !d.idProofNumber.trim()) {
        setBookingError(`Please complete all details for Devotee #${i + 1}.`);
        return;
      }
    }

    setSubmitting(true);
    setBookingError('');
    try {
      const res = await bookingService.createBooking({
        slotId: selectedSlot._id,
        devotees: devotees.map((d) => ({ ...d, age: Number(d.age) }))
      });
      const created = res.data;
      await loadSlots();

      if (created.status === 'confirmed') {
        navigate(`/tickets/${created._id}`);
      } else {
        setPendingBooking(created);
        setPaymentModalOpen(true);
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentComplete = ({ payment, booking }) => {
    setPaymentModalOpen(false);
    if (payment?.status === 'success') {
      navigate(`/tickets/${booking._id}`);
    } else {
      navigate('/bookings');
    }
  };

  if (loadingTemple) {
    return (
      <DashboardLayout>
        <Loader size="lg" label="Loading Temple Sanctuary..." />
      </DashboardLayout>
    );
  }

  if (error || !temple) {
    return (
      <DashboardLayout>
        <EmptyState
          title="Temple not found"
          description={error || 'The requested temple could not be loaded.'}
          actionText="Back to Temples"
          onAction={() => navigate('/temples')}
        />
      </DashboardLayout>
    );
  }

  const totalAmount = selectedSlot ? selectedSlot.price * devotees.length : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link to="/temples" className="inline-flex items-center gap-2 text-sm text-amber-300 hover:underline">
          <ArrowLeft size={16} />
          <span>Back to All Temples</span>
        </Link>

        <div className="glass rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-5">
          <img
            src={resolveTempleImage(temple.image)}
            alt={temple.name}
            className="w-full h-64 lg:h-full object-cover lg:col-span-2 border-b lg:border-b-0 lg:border-r border-amber-400/20"
          />
          <div className="p-6 lg:col-span-3 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl md:text-3xl font-display font-extrabold text-gold-gradient">
                {temple.name}
              </h1>
              <Badge variant="primary">{temple.state}</Badge>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-emerald-100/85">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} className="text-amber-300" />
                {temple.location}, {temple.state}
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-300" />
                {temple.deity}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={14} className="text-amber-300" />
                {temple.timings}
              </span>
            </div>

            <p className="text-sm text-emerald-100/80 leading-relaxed">{temple.description}</p>

            <div className="text-xs text-amber-200/85 bg-emerald-950/60 border border-amber-400/15 rounded-xl px-4 py-2.5">
              <strong className="text-amber-300">Dress Code:</strong> {temple.dressCode}
            </div>

            {temple.highlights?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {temple.highlights.map((h) => (
                  <Badge key={h} variant="secondary">{h}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <Card title="1. Choose Date &amp; Time Slot" subtitle="Real-time seat availability per darshan category">
              <div className="space-y-4">
                <Input
                  label="Preferred Darshan Date"
                  type="date"
                  value={selectedDate}
                  min={todayStr()}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />

                {loadingSlots ? (
                  <Loader label="Checking Slot Availability..." />
                ) : slots.length === 0 ? (
                  <EmptyState
                    title="No slots scheduled for this date"
                    description="Try selecting another upcoming date to check available darshan windows."
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {slots.map((slot) => {
                      const remaining = Math.max(0, slot.totalCapacity - slot.bookedCount);
                      const isAvailable = slot.status === 'open' && remaining > 0;
                      const isSelected = selectedSlot?._id === slot._id;

                      return (
                        <button
                          type="button"
                          key={slot._id}
                          disabled={!isAvailable}
                          onClick={() => setSelectedSlot(slot)}
                          className={`p-4 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'bg-amber-400/15 border-amber-400 ring-2 ring-amber-400/40'
                              : isAvailable
                              ? 'bg-emerald-950/60 border-amber-400/20 hover:border-amber-400/55'
                              : 'bg-emerald-950/30 border-emerald-800/40 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-bold text-amber-200">
                              {slot.startTime} - {slot.endTime}
                            </span>
                            <Badge variant={isAvailable ? 'success' : 'danger'}>
                              {isAvailable ? `${remaining} left` : slot.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-xs font-semibold text-ivory-100">{slot.categoryName}</p>
                          <p className="text-xs text-amber-300 mt-1 font-semibold">
                            {slot.price === 0 ? 'FREE DARSHAN' : `INR ${slot.price} / devotee`}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card title="2. Devotee Details &amp; Confirm" subtitle="Add up to 10 devotees in one pass">
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                {bookingError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs px-4 py-3 rounded-xl">
                    {bookingError}
                  </div>
                )}

                {selectedSlot ? (
                  <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-400/30 text-xs space-y-1">
                    <p className="font-semibold text-amber-200 flex items-center gap-1.5">
                      <CheckCircle2 size={14} />
                      <span>{selectedSlot.categoryName} ({selectedSlot.date})</span>
                    </p>
                    <p className="text-ivory-200/80">
                      Slot: {selectedSlot.startTime} - {selectedSlot.endTime}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-amber-200/75 bg-emerald-950/60 border border-amber-400/15 rounded-xl p-3">
                    Select a time slot on the left to enable booking.
                  </p>
                )}

                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                  {devotees.map((devotee, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-emerald-950/65 border border-amber-400/15 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <Users size={13} />
                          Devotee #{idx + 1}
                        </span>
                        {devotees.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeDevotee(idx)}
                            className="text-rose-400 hover:text-rose-300 p-1"
                            title="Remove devotee"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>

                      <Input
                        placeholder="Full Name"
                        value={devotee.name}
                        onChange={(e) => handleDevoteeChange(idx, 'name', e.target.value)}
                        required
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          min="1"
                          max="120"
                          placeholder="Age"
                          value={devotee.age}
                          onChange={(e) => handleDevoteeChange(idx, 'age', e.target.value)}
                          required
                        />
                        <Select
                          value={devotee.gender}
                          onChange={(e) => handleDevoteeChange(idx, 'gender', e.target.value)}
                          options={[
                            { value: 'Male', label: 'Male' },
                            { value: 'Female', label: 'Female' },
                            { value: 'Other', label: 'Other' },
                          ]}
                          placeholder={null}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Select
                          value={devotee.idProofType}
                          onChange={(e) => handleDevoteeChange(idx, 'idProofType', e.target.value)}
                          options={[
                            { value: 'Aadhaar', label: 'Aadhaar' },
                            { value: 'Passport', label: 'Passport' },
                            { value: 'Voter ID', label: 'Voter ID' },
                            { value: 'PAN', label: 'PAN' },
                          ]}
                          placeholder={null}
                        />
                        <Input
                          placeholder="ID Number"
                          value={devotee.idProofNumber}
                          onChange={(e) => handleDevoteeChange(idx, 'idProofNumber', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {devotees.length < 10 && (
                  <Button type="button" variant="outline" size="sm" onClick={addDevotee} className="w-full gap-1.5">
                    <Plus size={14} />
                    <span>Add Another Devotee</span>
                  </Button>
                )}

                <div className="border-t border-amber-400/15 pt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-emerald-200/80">Total ({devotees.length} Ticket{devotees.length > 1 ? 's' : ''})</span>
                    <span className="text-xl font-display font-bold text-amber-300">
                      {totalAmount === 0 ? 'FREE' : `INR ${totalAmount}`}
                    </span>
                  </div>

                  <Button type="submit" className="w-full py-2.5" disabled={submitting || !selectedSlot}>
                    {submitting
                      ? 'Reserving Slots...'
                      : totalAmount === 0
                      ? 'Confirm Free Darshan'
                      : 'Proceed to Payment'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>

      <MockPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => {
          setPaymentModalOpen(false);
          navigate('/bookings');
        }}
        booking={pendingBooking}
        onPaymentComplete={handlePaymentComplete}
      />
    </DashboardLayout>
  );
};

export default TempleDetail;
