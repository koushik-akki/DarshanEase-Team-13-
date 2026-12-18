import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Sparkles, QrCode, CalendarCheck, ShieldCheck, MapPin, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import templeService, { resolveTempleImage } from '../services/templeService';
import Loader from '../components/Loader';

const Landing = () => {
  const { user } = useAuth();
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await templeService.getTemples({ limit: 5, activeOnly: true });
        setTemples(res.data?.items || []);
      } catch {
        setTemples([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col text-ivory-100">
      <Navbar />

      <section className="relative overflow-hidden py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto text-center space-y-6 animate-page-enter">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-[0.2em]">
            <Sparkles size={14} />
            <span>Sacred Queue-Free Pilgrimage</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold leading-tight text-ivory-50">
            Divine Darshan,{' '}
            <span className="text-gold-gradient">Reserved in Moments</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base md:text-lg text-emerald-100/80 leading-relaxed">
            Explore India&apos;s revered shrines, check live darshan slot availability, book multi-devotee
            tickets online, and receive instant verifiable QR-code passes.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link to="/register">
              <Button size="lg" className="gap-2">
                <span>Start Booking Darshan</span>
                <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">
                Sign In to Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: CalendarCheck,
              title: 'Live Slot Availability',
              desc: 'Pick your preferred date, darshan category, and time window with atomic overbooking protection.'
            },
            {
              icon: QrCode,
              title: 'Instant QR & PDF Pass',
              desc: 'Download a verifiable digital QR ticket for your family or group right after confirmation.'
            },
            {
              icon: ShieldCheck,
              title: 'Transparent Refunds',
              desc: 'Cancel eligible tickets with one click and track refund processing directly from your dashboard.'
            }
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="glass rounded-2xl p-6 space-y-3">
                <div className="h-11 w-11 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-display font-bold text-amber-100">{feat.title}</h3>
                <p className="text-sm text-emerald-100/75 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-gold-gradient">
              Sacred Partner Temples
            </h2>
            <p className="text-sm text-emerald-200/75 mt-1">
              Sign in to explore live darshan dates and reserve passes.
            </p>
          </div>
          <Link to="/login" className="text-sm font-semibold text-amber-300 hover:underline">
            View All &rarr;
          </Link>
        </div>

        {loading ? (
          <Loader label="Loading Sacred Temples..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {temples.map((temple) => (
              <Link key={temple._id} to="/login" className="glass rounded-2xl overflow-hidden temple-card-3d block">
                <img
                  src={resolveTempleImage(temple.image)}
                  alt={temple.name}
                  className="w-full h-44 object-cover border-b border-amber-400/15"
                />
                <div className="p-5 space-y-2">
                  <h3 className="font-display font-bold text-lg text-amber-100">{temple.name}</h3>
                  <p className="text-xs text-amber-300/85 flex items-center gap-1.5">
                    <MapPin size={13} />
                    <span>{temple.location}, {temple.state}</span>
                  </p>
                  <p className="text-xs text-emerald-100/75 line-clamp-2">{temple.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Landing;
