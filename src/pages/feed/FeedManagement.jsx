import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, Minus, Plus, Trash2, Wheat, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { computeFeedStock, deleteFeedLog, saveFeedLog } from '../../services/feedService';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { OutlinedInput, OutlinedSelect } from '../../components/common/OutlinedField';
import { formatCurrency, formatDisplayDate, getTodayISO } from '../../utils/dateHelpers';

const UNITS = ['kg', 'bag', 'bundle', 'litre', 'ton'];

export default function FeedManagement() {
  const { user } = useAuth();
  const { feedLogs, farmId } = useFarmData();
  const toast = useToast();

  const [modalType, setModalType] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({
    itemName: '',
    quantity: '',
    unit: 'kg',
    cost: '',
    date: getTodayISO(),
    belongsTo: 'Whole farm',
    note: '',
  });

  const stockBalances = useMemo(() => computeFeedStock(feedLogs), [feedLogs]);
  const sortedLogs = useMemo(
    () => [...feedLogs].sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [feedLogs]
  );

  function openModal(type) {
    setEditingId(null);
    setForm({
      itemName: stockBalances[0]?.itemName || '',
      quantity: '',
      unit: stockBalances[0]?.unit || 'kg',
      cost: '',
      date: getTodayISO(),
      belongsTo: 'Whole farm',
      note: '',
    });
    setModalType(type);
  }

  function openEditModal(log) {
    setEditingId(log.id);
    setForm({
      itemName: log.itemName || '',
      quantity: String(log.quantity ?? ''),
      unit: log.unit || 'kg',
      cost: log.cost ? String(log.cost) : '',
      date: log.date || getTodayISO(),
      belongsTo: log.belongsTo || 'Whole farm',
      note: log.note || '',
    });
    setModalType(log.type === 'out' ? 'out' : 'in');
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.itemName.trim()) {
      toast.error('Enter feed / fodder item name.');
      return;
    }
    if (!form.quantity || Number(form.quantity) <= 0) {
      toast.error('Enter a valid quantity.');
      return;
    }
    setSaving(true);
    try {
      await saveFeedLog(farmId, { ...form, type: modalType }, user, editingId);
      toast.success(
        editingId
          ? 'Feed log updated.'
          : modalType === 'in'
            ? 'Feed stock added.'
            : 'Feed usage logged.'
      );
      setModalType(null);
      setEditingId(null);
    } catch (err) {
      toast.error(err?.message || 'Could not save feed log.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    const id = deleteId;
    setDeleteId(null);
    if (!id) return;
    try {
      await deleteFeedLog(farmId, id, user);
      toast.success('Feed log deleted.');
    } catch (err) {
      toast.error(err?.message || 'Could not delete feed log.');
    }
  }

  return (
    <div className="space-y-4 pb-28">
      <section>
        <h2 className="mb-2 text-sm font-bold text-[var(--text-primary)]">
          Available Feed &amp; Fodder Stock
        </h2>
        {stockBalances.length === 0 ? (
          <EmptyState
            icon={Wheat}
            title="No feed stock recorded"
            subtitle="Tap + Stock In to record fodder/concentrate purchases (auto-logs expense)."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 md:gap-3">
            {stockBalances.map((item) => (
              <div
                key={`${item.itemName}_${item.unit}`}
                className="rounded-2xl border border-[var(--border-color)] bg-white p-3.5 shadow-2xs"
              >
                <div className="truncate text-xs font-bold text-[var(--text-secondary)]">
                  {item.itemName}
                </div>
                <div
                  className={`mt-1 text-xl font-bold ${
                    item.available <= 0 ? 'text-rose-600' : 'text-[var(--primary-text)]'
                  }`}
                >
                  {item.available.toFixed(1)} {item.unit}
                </div>
                <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                  In {item.stockIn} · Out {item.stockOut}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {sortedLogs.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-bold text-[var(--text-primary)]">Feed Activity Log</h2>
          <div className="space-y-2 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
            {sortedLogs.map((log) => {
              const isIn = log.type !== 'out';
              return (
                <div
                  key={log.id}
                  onClick={() => openEditModal(log)}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 shadow-2xs active:bg-black/[0.02]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isIn ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {isIn ? (
                        <ArrowDownLeft className="h-4.5 w-4.5" />
                      ) : (
                        <ArrowUpRight className="h-4.5 w-4.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {log.itemName}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {isIn ? 'Stock In' : 'Daily Usage'} · {formatDisplayDate(log.date)}
                      </div>
                      {log.createdBy?.name && (
                        <div className="text-[10px] text-[var(--text-muted)]">
                          Added by {log.createdBy.name}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="ml-2 flex items-center gap-2">
                    <div className="text-right">
                      <div
                        className={`text-sm font-bold ${
                          isIn ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isIn ? '+' : '-'}
                        {log.quantity} {log.unit}
                      </div>
                      {isIn && Number(log.cost) > 0 && (
                        <div className="text-xs font-medium text-rose-600">
                          {formatCurrency(log.cost)}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(log.id);
                      }}
                      className="rounded-lg p-1.5 text-rose-500 active:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-20 flex flex-col items-end gap-2.5">
        <FloatingActionBtn icon={Plus} label="Stock In" onClick={() => openModal('in')} />
        <FloatingActionBtn
          icon={Minus}
          label="Stock Out"
          variant="accent"
          onClick={() => openModal('out')}
        />
      </div>

      {modalType && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4">
          <form
            noValidate
            onSubmit={handleSave}
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {editingId
                  ? modalType === 'in'
                    ? 'Edit Feed Purchase'
                    : 'Edit Feed Usage'
                  : modalType === 'in'
                    ? 'Feed Stock In (Purchase)'
                    : 'Feed Stock Out (Daily Usage)'}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="rounded-full p-1.5 text-[var(--text-muted)] active:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <OutlinedInput
                type="text"
                list="feed-items-list"
                placeholder="Feed / Fodder item name"
                value={form.itemName}
                onChange={(e) => setForm((f) => ({ ...f, itemName: e.target.value }))}
              />
              <datalist id="feed-items-list">
                {stockBalances.map((s) => (
                  <option key={s.itemName} value={s.itemName} />
                ))}
              </datalist>

              <div className="grid grid-cols-2 gap-3">
                <OutlinedInput
                  type="number"
                  step="0.1"
                  min="0.1"
                  placeholder="Quantity"
                  value={form.quantity}
                  onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                />
                <OutlinedSelect
                  label="Unit"
                  value={form.unit}
                  onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </OutlinedSelect>
              </div>

              {modalType === 'in' && (
                <div className="grid grid-cols-2 gap-3">
                  <OutlinedInput
                    type="number"
                    min="0"
                    placeholder="Cost (₹)"
                    value={form.cost}
                    onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
                  />
                  <OutlinedSelect
                    label="Belongs to"
                    value={form.belongsTo}
                    onChange={(e) => setForm((f) => ({ ...f, belongsTo: e.target.value }))}
                  >
                    <option value="Whole farm">Whole farm</option>
                    <option value="Cows">Cows</option>
                    <option value="Goats">Goats</option>
                  </OutlinedSelect>
                </div>
              )}

              <OutlinedInput
                label="Date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />

              <OutlinedInput
                type="text"
                placeholder="Note (optional)"
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white shadow-md"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Check className="h-4.5 w-4.5" />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Feed Entry"
        message="Remove this feed entry and any linked expense?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
