import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Check, Moon, Sun, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteMilkLog, saveMilkLog } from '../../services/milkService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { OutlinedInput, OutlinedSelect } from '../../components/common/OutlinedField';
import { formatCurrency, getTodayISO } from '../../utils/dateHelpers';

export default function MilkForm({ defaultSpecies = 'Cow' }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { animals, milkLogs, farmId } = useFarmData();
  const toast = useToast();

  const isEdit = Boolean(id && id !== 'new');
  const existing = isEdit ? milkLogs.find((m) => m.id === id) : null;
  const modeParam = searchParams.get('mode') === 'individual' ? 'individual' : 'all';
  const dateParam = searchParams.get('date') || getTodayISO();

  const species = existing?.species || defaultSpecies;
  const mode = existing?.mode || modeParam;

  const activeAnimals = useMemo(
    () =>
      animals.filter(
        (a) => (a.species || 'Cow') === species && a.status === 'Active' && a.gender !== 'Male'
      ),
    [animals, species]
  );

  const [form, setForm] = useState({
    date: dateParam,
    animalId: mode === 'individual' ? activeAnimals[0]?.id || '' : '',
    morningLitres: '',
    morningRate: '',
    eveningLitres: '',
    eveningRate: '',
  });
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        date: existing.date || getTodayISO(),
        animalId: existing.animalId || '',
        morningLitres: String(existing.morningLitres ?? ''),
        morningRate: String(existing.morningRate ?? ''),
        eveningLitres: String(existing.eveningLitres ?? ''),
        eveningRate: String(existing.eveningRate ?? ''),
      });
    }
  }, [existing]);

  const mLitres = Number(form.morningLitres || 0) || 0;
  const mRate = Number(form.morningRate || 0) || 0;
  const eLitres = Number(form.eveningLitres || 0) || 0;
  const eRate = Number(form.eveningRate || 0) || 0;
  const totalLitres = Number((mLitres + eLitres).toFixed(2));
  const totalRevenue = Number((mLitres * mRate + eLitres * eRate).toFixed(2));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.date) {
      toast.error('Please select a date.');
      return;
    }
    if (mode === 'individual' && !form.animalId) {
      toast.error(`Please select a ${species.toLowerCase()}.`);
      return;
    }
    if (totalLitres <= 0) {
      toast.error('Enter morning or evening litres.');
      return;
    }

    setSaving(true);
    try {
      const selectedAnimal = activeAnimals.find((a) => a.id === form.animalId);
      await saveMilkLog(
        farmId,
        {
          date: form.date,
          species,
          mode,
          animalId: mode === 'individual' ? form.animalId : '',
          animalTag:
            mode === 'individual'
              ? selectedAnimal?.tagNo || selectedAnimal?.name || ''
              : '',
          morningLitres: form.morningLitres,
          morningRate: form.morningRate,
          eveningLitres: form.eveningLitres,
          eveningRate: form.eveningRate,
        },
        user,
        isEdit ? id : null
      );
      toast.success('Milk log saved.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not save milk log.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setConfirmOpen(false);
    try {
      await deleteMilkLog(farmId, id, user);
      toast.success('Milk log deleted.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not delete milk log.');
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

        {mode === 'individual' && (
          <OutlinedSelect
            label={`Select ${species}`}
            value={form.animalId}
            onChange={(e) => setForm((f) => ({ ...f, animalId: e.target.value }))}
          >
            <option value="">Choose animal...</option>
            {activeAnimals.map((a) => (
              <option key={a.id} value={a.id}>
                #{a.tagNo} {a.name ? `— ${a.name}` : ''}
              </option>
            ))}
          </OutlinedSelect>
        )}

        <div className="rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Sun className="h-5 w-5" style={{ color: 'var(--primary)' }} />
            <span>Morning</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <OutlinedInput
              type="number"
              step="0.1"
              min="0"
              placeholder="Litres"
              value={form.morningLitres}
              onChange={(e) => setForm((f) => ({ ...f, morningLitres: e.target.value }))}
            />
            <OutlinedInput
              type="number"
              step="0.5"
              min="0"
              placeholder="Rate"
              value={form.morningRate}
              onChange={(e) => setForm((f) => ({ ...f, morningRate: e.target.value }))}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Moon className="h-5 w-5" style={{ color: 'var(--primary)' }} />
            <span>Evening</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <OutlinedInput
              type="number"
              step="0.1"
              min="0"
              placeholder="Litres"
              value={form.eveningLitres}
              onChange={(e) => setForm((f) => ({ ...f, eveningLitres: e.target.value }))}
            />
            <OutlinedInput
              type="number"
              step="0.5"
              min="0"
              placeholder="Rate"
              value={form.eveningRate}
              onChange={(e) => setForm((f) => ({ ...f, eveningRate: e.target.value }))}
            />
          </div>
        </div>

        <div
          className="flex items-center justify-between rounded-2xl px-4 py-3.5"
          style={{ backgroundColor: 'var(--primary-soft)' }}
        >
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">Day total</div>
            {totalRevenue > 0 && (
              <div className="text-[11px] text-[var(--primary-text)]">
                Auto-logs {formatCurrency(totalRevenue)} to Finance
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-lg font-bold" style={{ color: 'var(--primary-text)' }}>
              {totalLitres} L
            </div>
            {totalRevenue > 0 && (
              <div className="text-xs font-semibold" style={{ color: 'var(--primary-text)' }}>
                {formatCurrency(totalRevenue)}
              </div>
            )}
          </div>
        </div>

        {isEdit && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Milk Log</span>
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
        title="Delete Milk Log"
        message="Delete this milk log and its linked finance income entry?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
