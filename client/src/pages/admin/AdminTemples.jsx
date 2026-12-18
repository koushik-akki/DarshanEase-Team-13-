import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Landmark } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Input from '../../components/Input';
import Textarea from '../../components/Textarea';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import templeService, { resolveTempleImage } from '../../services/templeService';

const DEFAULT_FORM = {
  name: '',
  location: '',
  state: '',
  deity: '',
  description: '',
  timings: '04:00 AM - 10:00 PM',
  dressCode: 'Traditional attire recommended',
  highlights: '',
  sarvaPrice: '0',
  specialPrice: '300',
  vipPrice: '1000',
  imageUrl: '',
  isActive: true,
};

const AdminTemples = () => {
  const [temples, setTemples] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchTemples = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await templeService.getTemples({ search, page, limit: 10 });
      setTemples(res.data?.items || []);
      setPages(res.data?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load temples.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchTemples();
  }, [fetchTemples]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(DEFAULT_FORM);
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingId(t._id);
    const findPrice = (keyword, fallback) =>
      String(t.ticketCategories?.find((c) => c.name.toLowerCase().includes(keyword))?.price ?? fallback);

    setFormData({
      name: t.name || '',
      location: t.location || '',
      state: t.state || '',
      deity: t.deity || '',
      description: t.description || '',
      timings: t.timings || '',
      dressCode: t.dressCode || '',
      highlights: (t.highlights || []).join(', '),
      sarvaPrice: findPrice('sarva', 0),
      specialPrice: findPrice('special', 300),
      vipPrice: findPrice('vip', 1000),
      imageUrl: t.image || '',
      isActive: t.isActive !== false,
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('name', formData.name);
      fd.append('location', formData.location);
      fd.append('state', formData.state);
      fd.append('deity', formData.deity);
      fd.append('description', formData.description);
      fd.append('timings', formData.timings);
      fd.append('dressCode', formData.dressCode);
      fd.append('isActive', String(formData.isActive));
      fd.append(
        'highlights',
        JSON.stringify(
          formData.highlights
            .split(',')
            .map((h) => h.trim())
            .filter(Boolean)
        )
      );
      fd.append(
        'ticketCategories',
        JSON.stringify([
          { name: 'Sarva Darshan', price: Number(formData.sarvaPrice || 0), description: 'General Queue Darshan' },
          { name: 'Special Entry Darshan', price: Number(formData.specialPrice || 300), description: 'Priority Expedited Darshan' },
          { name: 'VIP Break Darshan', price: Number(formData.vipPrice || 1000), description: 'Exclusive Protocol Darshan' }
        ])
      );

      if (imageFile) {
        fd.append('image', imageFile);
      } else if (formData.imageUrl) {
        fd.append('image', formData.imageUrl);
      }

      if (editingId) {
        await templeService.updateTemple(editingId, fd);
        setFeedback('Temple updated successfully.');
      } else {
        await templeService.createTemple(fd);
        setFeedback('New temple added successfully.');
      }
      setModalOpen(false);
      fetchTemples();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save temple.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await templeService.deleteTemple(deleteTarget._id);
      setFeedback(`Deleted ${deleteTarget.name}.`);
      setDeleteTarget(null);
      fetchTemples();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete temple.');
      setDeleteTarget(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Admin Temple Registry
            </p>
            <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
              Manage Temples
            </h1>
          </div>
          <Button onClick={openCreateModal} className="gap-1.5">
            <Plus size={16} />
            <span>Add Temple</span>
          </Button>
        </div>

        <SearchBar
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search temples by name, location, state..."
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
          <Loader size="lg" label="Loading Temples..." />
        ) : temples.length === 0 ? (
          <EmptyState
            icon={Landmark}
            title="No temples found"
            description="Add a new temple to begin scheduling darshan slots."
            actionText="Add Temple"
            onAction={openCreateModal}
          />
        ) : (
          <>
            <Table
              headers={['Temple', 'Location', 'Deity', 'Timings', 'Status', 'Actions']}
              data={temples}
              renderRow={(t) => (
                <tr key={t._id} className="hover:bg-emerald-900/30 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveTempleImage(t.image)}
                        alt={t.name}
                        className="h-11 w-14 rounded-lg object-cover border border-amber-400/20 shrink-0"
                      />
                      <span className="font-semibold text-sm text-ivory-100">{t.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-ivory-200">{t.location}, {t.state}</td>
                  <td className="px-5 py-4 text-xs text-amber-200">{t.deity}</td>
                  <td className="px-5 py-4 text-xs text-emerald-200/80 max-w-[200px] truncate">{t.timings}</td>
                  <td className="px-5 py-4">
                    <Badge variant={t.isActive ? 'success' : 'danger'}>
                      {t.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEditModal(t)} className="gap-1">
                        <Pencil size={13} />
                        <span>Edit</span>
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => setDeleteTarget(t)} className="gap-1">
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              )}
            />
            <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Temple Details' : 'Add New Temple'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Temple Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Presiding Deity"
              value={formData.deity}
              onChange={(e) => setFormData({ ...formData, deity: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="City / Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />
            <Input
              label="State"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Darshan Timings"
              value={formData.timings}
              onChange={(e) => setFormData({ ...formData, timings: e.target.value })}
              required
            />
            <Input
              label="Dress Code"
              value={formData.dressCode}
              onChange={(e) => setFormData({ ...formData, dressCode: e.target.value })}
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />

          <Input
            label="Highlights (comma-separated)"
            value={formData.highlights}
            onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
            placeholder="Golden Vimana, Sacred Prasadam, Evening Aarti"
          />

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Sarva Price (INR)"
              type="number"
              min="0"
              value={formData.sarvaPrice}
              onChange={(e) => setFormData({ ...formData, sarvaPrice: e.target.value })}
            />
            <Input
              label="Special Entry (INR)"
              type="number"
              min="0"
              value={formData.specialPrice}
              onChange={(e) => setFormData({ ...formData, specialPrice: e.target.value })}
            />
            <Input
              label="VIP Break (INR)"
              type="number"
              min="0"
              value={formData.vipPrice}
              onChange={(e) => setFormData({ ...formData, vipPrice: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-200/80 mb-1.5">
                Upload Temple Image (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-ivory-200 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-amber-400 file:text-emerald-950 file:font-semibold"
              />
            </div>
            <Input
              label="Or Image URL"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="/uploads/tirumala.svg"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-ivory-200 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded border-amber-400/40 bg-emerald-950 text-amber-400"
            />
            <span>Temple is active and visible to devotees</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Temple' : 'Create Temple'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Temple?"
        message={`Are you sure you want to delete ${deleteTarget?.name}? All unbooked slots for this temple will also be removed.`}
        confirmText="Delete Temple"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminTemples;
