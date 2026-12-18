import React, { useEffect, useState, useCallback } from 'react';
import { Users, UserCheck, UserX } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import adminService from '../../services/adminService';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getUsers({ search, page, limit: 12 });
      setUsers(res.data?.items || []);
      setPages(res.data?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    try {
      const res = await adminService.toggleUserStatus(toggleTarget._id);
      setFeedback(res.message);
      setToggleTarget(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update user status.');
      setToggleTarget(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
            Devotee Directory
          </p>
          <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
            Registered Users
          </h1>
        </div>

        <SearchBar
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search users by name, email, or city..."
        />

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
          <Loader size="lg" label="Loading Registered Users..." />
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No users found" />
        ) : (
          <>
            <Table
              headers={['Name & Email', 'Phone', 'City', 'Role', 'Status', 'Action']}
              data={users}
              renderRow={(u) => (
                <tr key={u._id} className="hover:bg-emerald-900/30 transition-colors">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-ivory-100">{u.name}</p>
                    <p className="text-xs text-emerald-200/70">{u.email}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{u.phone || '-'}</td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{u.city || '-'}</td>
                  <td className="px-5 py-4">
                    <Badge variant={u.role === 'admin' ? 'primary' : 'info'}>{u.role.toUpperCase()}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={u.isActive !== false ? 'success' : 'danger'}>
                      {u.isActive !== false ? 'ACTIVE' : 'DISABLED'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {u.role !== 'admin' && (
                      <Button
                        size="sm"
                        variant={u.isActive !== false ? 'danger' : 'success'}
                        onClick={() => setToggleTarget(u)}
                        className="gap-1"
                      >
                        {u.isActive !== false ? <UserX size={13} /> : <UserCheck size={13} />}
                        <span>{u.isActive !== false ? 'Disable' : 'Activate'}</span>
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
        isOpen={!!toggleTarget}
        title={toggleTarget?.isActive !== false ? 'Disable User Account?' : 'Activate User Account?'}
        message={`Change access status for ${toggleTarget?.name} (${toggleTarget?.email})?`}
        confirmText="Confirm"
        variant={toggleTarget?.isActive !== false ? 'danger' : 'success'}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminUsers;
