import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Info, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteBreedingRecord, saveBreedingRecord } from '../../services/breedingService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  OutlinedBox,
  OutlinedInput,
  OutlinedSelect,
  OutlinedTextarea,
} from '../../components/common/OutlinedField';
import { calculateExpectedDelivery, getTodayISO } from '../../utils/dateHelpers';

export default function BreedingForm({ defaultSpecies = 'Cow' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { animals, breeding, farmId } = useFarmData();
  const toast = useToast();

  const isEdit = Boolean(id && id !== 'new');
  const existing = isEdit ? breeding.find((b) => b.id === id) : null;
  const species = existing?.species || defaultSpecies;

  const femaleActiveAnimals = useMemo(
    () =>
      animals.filter(
        (a) =>
          (a.species || 'Cow') === species &&
          a.status === 'Active' &&
          a.gender === 'Female'
      ),
    [animals, species]
  );

  const [form, setForm] = useState({
    animalId: '',
    matingDate: getTodayISO(),
    method: 'Natural',
    sireId: '',
    expectedDeliveryDate: calculateExpectedDelivery(getTodayISO(), species),
    status: 'Pending',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        animalId: existing.animalId || '',
        matingDate: existing.matingDate || getTodayISO(),
        method: existing.method || 'Natural',
        sireId: existing.sireId || '',
        expectedDeliveryDate:
          existing.expectedDeliveryDate ||
          calculateExpectedDelivery(existing.matingDate || getTodayISO(), species),
        status: existing.status || 'Pending',
        notes: existing.notes || '',
      });
    } else if (femaleActiveAnimals.length > 0) {
      setForm((f) => (f.animalId ? f : { ...f, animalId: femaleActiveAnimals[0].id }));
    }
  }, [existing, femaleActiveAnimals, species]);

  function handleMatingDateChange(newDate) {
    setForm((f) => ({
      ...f,
      matingDate: newDate,
      expectedDeliveryDate: calculateExpectedDelivery(newDate, species),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.animalId) {
      toast.error(`Please select an active female ${species.toLowerCase()}.`);
      return;
    }
    setSaving(true);
    try {
      const animal = femaleActiveAnimals.find((a) => a.id === form.animalId);
      await saveBreedingRecord(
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
      toast.success('Breeding record saved & reminder updated.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not save breeding record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setConfirmOpen(false);
    try {
      await deleteBreedingRecord(farmId, id, user);
      toast.success('Breeding record deleted.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not delete record.');
    }
  }

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="space-y-3.5 pb-24">
        <OutlinedBox label="Animal">
          {femaleActiveAnimals.length === 0 ? (
            <div className="flex items-start gap-2.5 py-0.5 text-xs text-[var(--text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              <span>
                No active female {species.toLowerCase()}s found. Only females can be selected here
                — add a female, or edit the animal and set Gender to Female.
              </span>
            </div>
          ) : (
            <select
              value={form.animalId}
              onChange={(e) => setForm((f) => ({ ...f, animalId: e.target.value }))}
              className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none"
            >
              <option value="">Select animal...</option>
              {femaleActiveAnimals.map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.tagNo} {a.name ? `— ${a.name}` : ''}
                </option>
              ))}
            </select>
          )}
        </OutlinedBox>

        <OutlinedInput
          label="Mating / AI date"
          type="date"
          value={form.matingDate}
          onChange={(e) => handleMatingDateChange(e.target.value)}
        />

        <OutlinedSelect
          label="Method"
          value={form.method}
          onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}
        >
          <option value="Natural">Natural</option>
          <option value="Artificial insemination">Artificial insemination</option>
        </OutlinedSelect>

        <OutlinedInput
          type="text"
          placeholder="Sire (bull / buck / semen ID)"
          value={form.sireId}
          onChange={(e) => setForm((f) => ({ ...f, sireId: e.target.value }))}
        />

        <OutlinedInput
          label="Expected delivery (auto: cow 283 d, goat 150 d)"
          type="date"
          value={form.expectedDeliveryDate}
          onChange={(e) => setForm((f) => ({ ...f, expectedDeliveryDate: e.target.value }))}
        />

        <OutlinedSelect
          label="Status"
          value={form.status}
          onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Delivered">Delivered</option>
          <option value="Failed">Failed</option>
        </OutlinedSelect>

        <OutlinedTextarea
          rows={3}
          placeholder="Notes"
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
        />

        {isEdit && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Breeding Record</span>
          </button>
        )}

        <div className="fixed right-0 bottom-0 left-0 z-20 bg-[var(--bg-app)] p-3">
          <div className="mx-auto max-w-md md:max-w-3xl lg:max-w-5xl">
            <button
              type="submit"
              disabled={saving || femaleActiveAnimals.length === 0}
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
        title="Delete Breeding Record"
        message="Delete this breeding record and its linked reminder?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
