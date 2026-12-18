import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Menu, Bell, Sparkles } from 'lucide-react';
import Button from './Button';
import Badge from './Badge';
import notificationService from '../services/notificationService';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadUnread = async () => {
      if (!user) return;
      try {
        const res = await notificationService.getNotifications({ limit: 5 });
        if (active) setUnreadCount(res.data?.unreadCount || 0);
      } catch {
        // Ignore silent badge refresh error
      }
    };
    loadUnread();
    return () => {
      active = false;
    };
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass border-b border-amber-400/20 sticky top-0 z-40 px-4 md:px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        {user && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-amber-200 hover:text-amber-100 p-1.5 rounded-lg hover:bg-emerald-900/60 transition-colors"
            aria-label="Toggle menu"
          >
            <Menu size={20} />
          </button>
        )}
        <Link
          to={user ? (user.role === 'admin' ? '/admin/dashboard' : '/dashboard') : '/'}
          className="flex items-center gap-2.5 group"
        >
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 flex items-center justify-center text-emerald-950 shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform">
            <Sparkles size={18} />
          </div>
          <div>
            <span className="text-lg md:text-xl font-display font-bold text-gold-gradient tracking-wider block leading-none">
              DarshanEase
            </span>
            <span className="text-[10px] tracking-[0.22em] uppercase text-emerald-200/70 hidden sm:block">
              Sacred Pilgrimage Portal
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center space-x-3 md:space-x-4">
        {user ? (
          <>
            <Badge variant={user.role === 'admin' ? 'primary' : 'success'} className="hidden sm:inline-flex uppercase">
              {user.role === 'admin' ? 'Admin' : 'Devotee'}
            </Badge>

            <Link
              to="/notifications"
              className="relative p-2 rounded-xl text-amber-200 hover:bg-emerald-900/70 border border-amber-400/15 transition-colors"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-amber-400 text-emerald-950 text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              className="flex items-center space-x-2 text-sm text-ivory-100 hover:text-amber-300 transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300">
                <UserIcon size={15} />
              </div>
              <span className="hidden sm:inline font-semibold">{user.name}</span>
            </Link>

            <Button variant="outline" size="sm" onClick={handleLogout} className="flex items-center space-x-1.5">
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </>
        ) : (
          <div className="flex items-center space-x-3">
            <Link to="/login" className="text-sm font-medium text-ivory-200 hover:text-amber-300 transition-colors">
              Sign In
            </Link>
            <Link to="/register">
              <Button size="sm">Register</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
