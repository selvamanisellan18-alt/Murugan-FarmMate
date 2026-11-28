import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Info, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteHealthRecord, saveHealthRecord } from '../../services/healthService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { OutlinedBox, OutlinedInput, OutlinedSelect } from '../../components/common/OutlinedField';
import { getTodayISO } from '../../utils/dateHelpers';

const HEALTH_TYPES = ['Vaccination', 'Deworming', 'Treatment', 'Checkup', 'Other'];

export default function HealthForm({ defaultSpecies = 'Cow' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { animals, health, farmId } = useFarmData();
  const toast = useToast();

  const isEdit = Boolean(id && id !== 'new');
  const existing = isEdit ? health.find((h) => h.id === id) : null;
  const species = existing?.species || defaultSpecies;

  const activeAnimals = useMemo(
    () =>
      animals.filter(
        (a) => (a.species || 'Cow') === species && (a.status === 'Active' || a.status === 'Dry')
      ),
    [animals, species]
  );

  const [form, setForm] = useState({
    animalId: '',
    type: 'Vaccination',
    date: getTodayISO(),
    description: '',
    medicineDose: '',
    cost: '',
    nextDueDate: '',
  });
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        animalId: existing.animalId || '',
        type: existing.type || 'Vaccination',
        date: existing.date || getTodayISO(),
        description: existing.description || '',
        medicineDose: existing.medicineDose || '',
        cost: existing.cost ?? '',
        nextDueDate: existing.nextDueDate || '',
      });
    } else if (activeAnimals.length > 0) {
      setForm((f) => (f.animalId ? f : { ...f, animalId: activeAnimals[0].id }));
    }
  }, [existing, activeAnimals]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.animalId) {
      toast.error(`Please select an active ${species.toLowerCase()}.`);
      return;
    }
    if (!form.description.trim()) {
      toast.error('Please enter description / disease / vaccine name.');
      return;
    }
    setSaving(true);
    try {
      const animal = activeAnimals.find((a) => a.id === form.animalId);
      await saveHealthRecord(
        farmId,
        {
          ...form,
          species,
          animalTag: animal?.tagNo || '',
          animalName: animal?.name || '',
        },
        user,
        isEdit ? id : null
      );
      toast.success('Health record saved.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not save health record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setConfirmOpen(false);
    try {
      await deleteHealthRecord(farmId, id, user);
      toast.success('Health record deleted.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not delete health record.');
    }
  }

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="space-y-3.5 pb-24">
        <OutlinedBox label="Animal">
          {activeAnimals.length === 0 ? (
            <div className="flex items-start gap-2.5 py-0.5 text-xs text-[var(--text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              <span>No active {species.toLowerCase()}s found. Add an animal first.</span>
            </div>
          ) : (
            <select
              value={form.animalId}
              onChange={(e) => setForm((f) => ({ ...f, animalId: e.target.value }))}
              className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none"
            >
              <option value="">Select animal...</option>
              {activeAnimals.map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.tagNo} {a.name ? `— ${a.name}` : ''}
                </option>
              ))}
            </select>
          )}
        </OutlinedBox>

        <OutlinedSelect
          label="Type"
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
        >
          {HEALTH_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </OutlinedSelect>

        <OutlinedInput
          label="Date"
          type="date"
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
        />

        <OutlinedInput
          type="text"
          placeholder="Description / disease / vaccine name"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />

        <OutlinedInput
          type="text"
          placeholder="Medicine & dose"
          value={form.medicineDose}
          onChange={(e) => setForm((f) => ({ ...f, medicineDose: e.target.value }))}
        />

        <OutlinedInput
          type="number"
          min="0"
          placeholder="Cost (₹)"
          value={form.cost}
          onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
        />

        <OutlinedInput
          label="Next due date (creates reminder)"
          type="date"
          value={form.nextDueDate}
          onChange={(e) => setForm((f) => ({ ...f, nextDueDate: e.target.value }))}
        />

        {isEdit && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Health Record</span>
          </button>
        )}

        <div className="fixed right-0 bottom-0 left-0 z-20 bg-[var(--bg-app)] p-3">
          <div className="mx-auto max-w-md md:max-w-3xl lg:max-w-5xl">
            <button
              type="submit"
              disabled={saving || activeAnimals.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white shadow-md disabled:opacity-50"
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
        title="Delete Health Record"
        message="Delete this health record and its linked expense/reminder?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
