import React, { useEffect, useState, useCallback } from 'react';
import { Plus, CalendarPlus, Pencil, Trash2, CalendarClock } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Select from '../../components/Select';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import templeService from '../../services/templeService';
import slotService from '../../services/slotService';

const todayStr = () => new Date().toISOString().slice(0, 10);

const AdminSlots = () => {
  const [temples, setTemples] = useState([]);
  const [slots, setSlots] = useState([]);
  const [templeFilter, setTempleFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [slotForm, setSlotForm] = useState({
    temple: '',
    date: todayStr(),
    startTime: '08:00 AM',
    endTime: '10:00 AM',
    categoryName: 'Special Entry Darshan',
    price: '300',
    totalCapacity: '100',
    status: 'open',
  });

  const [bulkForm, setBulkForm] = useState({
    temple: '',
    startDate: todayStr(),
    endDate: todayStr(),
    sarvaCap: '200',
    specialPrice: '300',
    specialCap: '100',
    vipPrice: '1000',
    vipCap: '30',
  });

  useEffect(() => {
    templeService.getTemples({ limit: 50 }).then((res) => {
      const list = res.data?.items || [];
      setTemples(list);
      if (list.length > 0) {
        setSlotForm((f) => ({ ...f, temple: f.temple || list[0]._id }));
        setBulkForm((f) => ({ ...f, temple: f.temple || list[0]._id }));
      }
    });
  }, []);

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await slotService.getSlots({
        temple: templeFilter,
        date: dateFilter,
        page,
        limit: 15
      });
      setSlots(res.data?.items || []);
      setPages(res.data?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load darshan slots.');
    } finally {
      setLoading(false);
    }
  }, [templeFilter, dateFilter, page]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const openCreateModal = () => {
    setEditingSlot(null);
    setSlotForm((prev) => ({
      ...prev,
      temple: templeFilter || temples[0]?._id || '',
      date: dateFilter || todayStr(),
      startTime: '08:00 AM',
      endTime: '10:00 AM',
      categoryName: 'Special Entry Darshan',
      price: '300',
      totalCapacity: '100',
      status: 'open'
    }));
    setSlotModalOpen(true);
  };

  const openEditModal = (slot) => {
    setEditingSlot(slot);
    setSlotForm({
      temple: slot.temple?._id || slot.temple,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      categoryName: slot.categoryName,
      price: String(slot.price),
      totalCapacity: String(slot.totalCapacity),
      status: slot.status
    });
    setSlotModalOpen(true);
  };

  const handleSaveSlot = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...slotForm,
        price: Number(slotForm.price),
        totalCapacity: Number(slotForm.totalCapacity)
      };
      if (editingSlot) {
        await slotService.updateSlot(editingSlot._id, payload);
        setFeedback('Darshan slot updated.');
      } else {
        await slotService.createSlot(payload);
        setFeedback('Darshan slot created.');
      }
      setSlotModalOpen(false);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save slot.');
    }
  };

  const handleBulkGenerate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await slotService.bulkCreateSlots({
        temple: bulkForm.temple,
        startDate: bulkForm.startDate,
        endDate: bulkForm.endDate,
        templates: [
          {
            startTime: '06:00 AM',
            endTime: '08:00 AM',
            categoryName: 'VIP Break Darshan',
            price: Number(bulkForm.vipPrice),
            totalCapacity: Number(bulkForm.vipCap)
          },
          {
            startTime: '09:00 AM',
            endTime: '12:00 PM',
            categoryName: 'Special Entry Darshan',
            price: Number(bulkForm.specialPrice),
            totalCapacity: Number(bulkForm.specialCap)
          },
          {
            startTime: '02:00 PM',
            endTime: '05:00 PM',
            categoryName: 'Sarva Darshan',
            price: 0,
            totalCapacity: Number(bulkForm.sarvaCap)
          }
        ]
      });
      setFeedback(res.message);
      setBulkModalOpen(false);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Bulk slot generation failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await slotService.deleteSlot(deleteTarget._id);
      setFeedback('Darshan slot deleted.');
      setDeleteTarget(null);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete slot.');
      setDeleteTarget(null);
    }
  };

  const templeOptions = temples.map((t) => ({ value: t._id, label: t.name }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Schedule &amp; Capacity Control
            </p>
            <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
              Manage Darshan Slots
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setBulkModalOpen(true)} className="gap-1.5">
              <CalendarPlus size={15} />
              <span>Bulk Generate</span>
            </Button>
            <Button size="sm" onClick={openCreateModal} className="gap-1.5">
              <Plus size={15} />
              <span>Add Slot</span>
            </Button>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <Select
            label="Filter by Temple"
            value={templeFilter}
            onChange={(e) => {
              setTempleFilter(e.target.value);
              setPage(1);
            }}
            options={templeOptions}
            placeholder="All Temples"
          />
          <Input
            label="Filter by Date"
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
          />
          <Button
            variant="outline"
            onClick={() => {
              setTempleFilter('');
              setDateFilter('');
              setPage(1);
            }}
          >
            Reset Filters
          </Button>
        </div>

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
          <Loader size="lg" label="Loading Darshan Slots..." />
        ) : slots.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No darshan slots found"
            description="Create a slot or bulk-generate schedules for any temple."
            actionText="Add Slot"
            onAction={openCreateModal}
          />
        ) : (
          <>
            <Table
              headers={['Temple', 'Date & Window', 'Category', 'Price', 'Booked / Cap', 'Status', 'Actions']}
              data={slots}
              renderRow={(s) => (
                <tr key={s._id} className="hover:bg-emerald-900/30 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-semibold text-ivory-100">{s.temple?.name}</td>
                  <td className="px-5 py-3.5 text-xs text-ivory-200">
                    <span className="font-semibold text-amber-200 block">{s.date}</span>
                    <span>{s.startTime} - {s.endTime}</span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ivory-200">{s.categoryName}</td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-amber-300">
                    {s.price === 0 ? 'FREE' : `INR ${s.price}`}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ivory-200">
                    {s.bookedCount} / {s.totalCapacity}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={s.status === 'open' ? 'success' : s.status === 'full' ? 'warning' : 'danger'}>
                      {s.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEditModal(s)}>
                        <Pencil size={13} />
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => setDeleteTarget(s)}>
                        <Trash2 size={13} />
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
        isOpen={slotModalOpen}
        onClose={() => setSlotModalOpen(false)}
        title={editingSlot ? 'Edit Darshan Slot' : 'Create Darshan Slot'}
      >
        <form onSubmit={handleSaveSlot} className="space-y-4">
          {!editingSlot && (
            <>
              <Select
                label="Temple"
                value={slotForm.temple}
                onChange={(e) => setSlotForm({ ...slotForm, temple: e.target.value })}
                options={templeOptions}
                required
              />
              <Input
                label="Date"
                type="date"
                value={slotForm.date}
                onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })}
                required
              />
            </>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start Time"
              value={slotForm.startTime}
              onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
              required
            />
            <Input
              label="End Time"
              value={slotForm.endTime}
              onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
              required
            />
          </div>
          <Input
            label="Category Name"
            value={slotForm.categoryName}
            onChange={(e) => setSlotForm({ ...slotForm, categoryName: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Ticket Price (INR)"
              type="number"
              min="0"
              value={slotForm.price}
              onChange={(e) => setSlotForm({ ...slotForm, price: e.target.value })}
              required
            />
            <Input
              label="Total Capacity"
              type="number"
              min="1"
              value={slotForm.totalCapacity}
              onChange={(e) => setSlotForm({ ...slotForm, totalCapacity: e.target.value })}
              required
            />
          </div>
          <Select
            label="Status"
            value={slotForm.status}
            onChange={(e) => setSlotForm({ ...slotForm, status: e.target.value })}
            options={[
              { value: 'open', label: 'Open' },
              { value: 'full', label: 'Full' },
              { value: 'closed', label: 'Closed' },
            ]}
            placeholder={null}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setSlotModalOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm">{editingSlot ? 'Update Slot' : 'Create Slot'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        title="Bulk Generate Daily Slots"
      >
        <form onSubmit={handleBulkGenerate} className="space-y-4">
          <Select
            label="Temple"
            value={bulkForm.temple}
            onChange={(e) => setBulkForm({ ...bulkForm, temple: e.target.value })}
            options={templeOptions}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start Date"
              type="date"
              value={bulkForm.startDate}
              onChange={(e) => setBulkForm({ ...bulkForm, startDate: e.target.value })}
              required
            />
            <Input
              label="End Date"
              type="date"
              value={bulkForm.endDate}
              onChange={(e) => setBulkForm({ ...bulkForm, endDate: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Special Entry Price"
              type="number"
              value={bulkForm.specialPrice}
              onChange={(e) => setBulkForm({ ...bulkForm, specialPrice: e.target.value })}
            />
            <Input
              label="Special Capacity"
              type="number"
              value={bulkForm.specialCap}
              onChange={(e) => setBulkForm({ ...bulkForm, specialCap: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="VIP Break Price"
              type="number"
              value={bulkForm.vipPrice}
              onChange={(e) => setBulkForm({ ...bulkForm, vipPrice: e.target.value })}
            />
            <Input
              label="VIP Capacity"
              type="number"
              value={bulkForm.vipCap}
              onChange={(e) => setBulkForm({ ...bulkForm, vipCap: e.target.value })}
            />
          </div>
          <Input
            label="Sarva Darshan (Free) Capacity"
            type="number"
            value={bulkForm.sarvaCap}
            onChange={(e) => setBulkForm({ ...bulkForm, sarvaCap: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setBulkModalOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm">Generate Slots</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Darshan Slot?"
        message={`Delete ${deleteTarget?.categoryName} on ${deleteTarget?.date}? Slots with existing bookings cannot be deleted.`}
        confirmText="Delete Slot"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminSlots;
