import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  CalendarClock,
  Ticket,
  CreditCard,
  Bell,
  User,
  Users,
  QrCode,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen }) => {
  const { user } = useAuth();

  const devoteeLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Explore Temples', path: '/temples', icon: Landmark },
    { name: 'My Bookings', path: '/bookings', icon: Ticket },
    { name: 'Payment History', path: '/payments', icon: CreditCard },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const adminLinks = [
    { name: 'Admin Overview', path: '/admin/dashboard', icon: ShieldCheck },
    { name: 'Manage Temples', path: '/admin/temples', icon: Landmark },
    { name: 'Darshan Slots', path: '/admin/slots', icon: CalendarClock },
    { name: 'All Bookings', path: '/admin/bookings', icon: Ticket },
    { name: 'Verify QR Pass', path: '/admin/verify-qr', icon: QrCode },
    { name: 'Payments & Refunds', path: '/admin/payments', icon: CreditCard },
    { name: 'Registered Users', path: '/admin/users', icon: Users },
    { name: 'Browse Temples', path: '/temples', icon: LayoutDashboard },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const links = user?.role === 'admin' ? adminLinks : devoteeLinks;

  return (
    <aside
      className={`fixed md:sticky top-[69px] left-0 h-[calc(100vh-69px)] w-64 glass border-r border-amber-400/20 transition-transform duration-300 z-30 md:translate-x-0 overflow-y-auto ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-5 flex flex-col h-full justify-between">
        <div className="space-y-6">
          <div>
            <span className="text-[11px] font-bold text-amber-300/70 uppercase tracking-[0.2em] px-3 block mb-3">
              {user?.role === 'admin' ? 'Admin Control' : 'Devotee Menu'}
            </span>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-amber-400/20 to-amber-500/5 text-amber-200 border border-amber-400/35 shadow-sm'
                          : 'text-ivory-200/75 hover:bg-emerald-900/60 hover:text-amber-100'
                      }`
                    }
                  >
                    <Icon size={17} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {user && (
          <div className="border-t border-amber-400/15 pt-4 px-2 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/70">
              Signed in as
            </p>
            <p className="text-sm font-semibold text-ivory-100 truncate">{user.name}</p>
            <p className="text-xs text-emerald-200/70 truncate">{user.email}</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
