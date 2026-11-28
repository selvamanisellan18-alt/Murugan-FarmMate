import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Check, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteTransaction,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  saveTransaction,
} from '../../services/financeService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  OutlinedInput,
  OutlinedSelect,
  OutlinedTextarea,
} from '../../components/common/OutlinedField';
import { getTodayISO } from '../../utils/dateHelpers';

export default function TransactionForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { transactions, farmId } = useFarmData();
  const toast = useToast();

  const isEdit = Boolean(id && id !== 'new');
  const existing = isEdit ? transactions.find((t) => t.id === id) : null;
  const initialType = searchParams.get('type') === 'expense' ? 'expense' : 'income';

  const [form, setForm] = useState({
    type: initialType,
    date: getTodayISO(),
    category: initialType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0],
    amount: '',
    belongsTo: 'Whole farm',
    note: '',
  });
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        type: existing.type || 'income',
        date: existing.date || getTodayISO(),
        category: existing.category || INCOME_CATEGORIES[0],
        amount: existing.amount ?? '',
        belongsTo: existing.belongsTo || 'Whole farm',
        note: existing.note || '',
      });
    }
  }, [existing]);

  const categories = form.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }
    setSaving(true);
    try {
      await saveTransaction(farmId, form, user, isEdit ? id : null);
      toast.success(form.type === 'expense' ? 'Expense saved.' : 'Income saved.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not save entry.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setConfirmOpen(false);
    try {
      await deleteTransaction(farmId, id, user);
      toast.success('Entry deleted.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not delete entry.');
    }
  }

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="space-y-3.5 pb-24">
        <OutlinedInput
          label="Date"
          type="date"
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
        />

        <OutlinedSelect
          label="Category"
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </OutlinedSelect>

        <OutlinedInput
          type="number"
          min="1"
          step="0.01"
          placeholder="Amount (₹)"
          value={form.amount}
          onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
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

        <OutlinedTextarea
          rows={3}
          placeholder="Note"
          value={form.note}
          onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
        />

        {isEdit && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Entry</span>
          </button>
        )}

        <div className="fixed right-0 bottom-0 left-0 z-20 bg-[var(--bg-app)] p-3">
          <div className="mx-auto max-w-md md:max-w-3xl lg:max-w-5xl">
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white shadow-md disabled:opacity-60"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Check className="h-4.5 w-4.5" />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Entry"
        message="Are you sure you want to delete this transaction?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
