import React, { useMemo, useState } from 'react';
import { Check, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteTransaction, recordGoatBatchSale } from '../../services/financeService';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { OutlinedInput, OutlinedTextarea } from '../../components/common/OutlinedField';
import { formatCurrency, formatDisplayDate, getTodayISO } from '../../utils/dateHelpers';

export default function BatchSaleForm() {
  const { user } = useAuth();
  const { transactions, farmId } = useFarmData();
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({
    date: getTodayISO(),
    count: '',
    totalWeight: '',
    saleAmount: '',
    note: '',
  });

  const batchSales = useMemo(
    () =>
      transactions
        .filter(
          (t) =>
            t.belongsTo === 'Goats' &&
            (t.category === 'Goat Batch Sale' || t.sourceRef?.type === 'goat_batch_sale')
        )
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [transactions]
  );

  function openNew() {
    setEditingId(null);
    setForm({
      date: getTodayISO(),
      count: '',
      totalWeight: '',
      saleAmount: '',
      note: '',
    });
    setShowModal(true);
  }

  function openEdit(sale) {
    setEditingId(sale.id);
    setForm({
      date: sale.date || getTodayISO(),
      count: String(sale.batchMeta?.count ?? ''),
      totalWeight: String(sale.batchMeta?.totalWeight ?? ''),
      saleAmount: String(sale.amount ?? ''),
      note: sale.batchMeta?.rawNote ?? '',
    });
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.count || Number(form.count) <= 0) {
      toast.error('Enter goat count.');
      return;
    }
    if (!form.saleAmount || Number(form.saleAmount) <= 0) {
      toast.error('Enter valid sale amount.');
      return;
    }
    setSaving(true);
    try {
      await recordGoatBatchSale(farmId, form, user, editingId);
      toast.success(editingId ? 'Batch sale updated.' : 'Goat batch sale recorded & synced to Finance.');
      setEditingId(null);
      setShowModal(false);
    } catch (err) {
      toast.error(err?.message || 'Could not save batch sale.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    const id = deleteId;
    setDeleteId(null);
    if (!id) return;
    try {
      await deleteTransaction(farmId, id, user);
      toast.success('Batch sale deleted.');
    } catch (err) {
      toast.error(err?.message || 'Could not delete batch sale.');
    }
  }

  return (
    <div className="space-y-3 pb-24">
      {batchSales.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No goat batch sales yet"
          subtitle="Record bulk goat sales (count, weight, sale amount) and auto-sync to Finance Income."
        />
      ) : (
        <div className="space-y-2.5 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
          {batchSales.map((sale) => (
            <div
              key={sale.id}
              onClick={() => openEdit(sale)}
              className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 shadow-2xs active:bg-black/[0.02]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {sale.batchMeta?.count ? `${sale.batchMeta.count} Goats Sold` : 'Goat Batch Sale'}
                  </span>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                    {formatDisplayDate(sale.date)}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">{sale.note}</div>
                {sale.createdBy?.name && (
                  <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                    Added by {sale.createdBy.name}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-emerald-700">
                  +{formatCurrency(sale.amount)}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteId(sale.id);
                  }}
                  className="rounded-lg p-1.5 text-rose-500 active:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-20">
        <FloatingActionBtn
          icon={Plus}
          label="Batch sale"
          variant="accent"
          onClick={openNew}
        />
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4">
          <form
            noValidate
            onSubmit={handleSave}
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {editingId ? 'Edit Goat Batch Sale' : 'Record Goat Batch Sale'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-full p-1.5 text-[var(--text-muted)] active:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <OutlinedInput
                label="Sale Date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />

              <div className="grid grid-cols-2 gap-3">
                <OutlinedInput
                  type="number"
                  min="1"
                  placeholder="Goat count"
                  value={form.count}
                  onChange={(e) => setForm((f) => ({ ...f, count: e.target.value }))}
                />
                <OutlinedInput
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="Total weight (kg)"
                  value={form.totalWeight}
                  onChange={(e) => setForm((f) => ({ ...f, totalWeight: e.target.value }))}
                />
              </div>

              <OutlinedInput
                type="number"
                min="1"
                placeholder="Sale amount (₹)"
                value={form.saleAmount}
                onChange={(e) => setForm((f) => ({ ...f, saleAmount: e.target.value }))}
              />

              <OutlinedTextarea
                rows={2}
                placeholder="Buyer / Notes"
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
              <span>{saving ? 'Saving...' : 'Save Batch Sale'}</span>
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Batch Sale"
        message="Delete this batch sale and its linked finance income entry?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
