import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteAnimal, saveAnimal } from '../../services/animalService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  OutlinedInput,
  OutlinedSelect,
  OutlinedTextarea,
} from '../../components/common/OutlinedField';

export default function AnimalForm({ defaultSpecies = 'Cow' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { animals, farmId } = useFarmData();
  const toast = useToast();

  const isEdit = Boolean(id && id !== 'new');
  const existing = isEdit ? animals.find((a) => a.id === id) : null;

  const [form, setForm] = useState({
    species: defaultSpecies,
    tagNo: '',
    name: '',
    breed: '',
    gender: 'Female',
    dob: '',
    motherTag: '',
    purchasePrice: '',
    status: 'Active',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        species: existing.species || defaultSpecies,
        tagNo: existing.tagNo || '',
        name: existing.name || '',
        breed: existing.breed || '',
        gender: existing.gender || 'Female',
        dob: existing.dob || '',
        motherTag: existing.motherTag || '',
        purchasePrice: existing.purchasePrice ?? '',
        status: existing.status || 'Active',
        notes: existing.notes || '',
      });
    }
  }, [existing, defaultSpecies]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.tagNo.trim() && !form.name.trim()) {
      toast.error('Please enter a Tag / ID number or Name.');
      return;
    }
    setSaving(true);
    try {
      await saveAnimal(farmId, form, user, isEdit ? id : null);
      toast.success(isEdit ? 'Animal updated.' : 'Animal saved.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not save animal.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setConfirmOpen(false);
    try {
      await deleteAnimal(farmId, id, user);
      toast.success('Animal record deleted.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not delete animal.');
    }
  }

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="space-y-3.5 pb-24">
        <OutlinedSelect
          label="Species"
          value={form.species}
          onChange={(e) => setForm((f) => ({ ...f, species: e.target.value }))}
        >
          <option value="Cow">Cow</option>
          <option value="Goat">Goat</option>
        </OutlinedSelect>

        <OutlinedInput
          type="text"
          placeholder="Tag / ID number"
          value={form.tagNo}
          onChange={(e) => setForm((f) => ({ ...f, tagNo: e.target.value }))}
        />

        <OutlinedInput
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />

        <OutlinedInput
          type="text"
          placeholder="Breed"
          value={form.breed}
          onChange={(e) => setForm((f) => ({ ...f, breed: e.target.value }))}
        />

        <OutlinedSelect
          label="Gender"
          value={form.gender}
          onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
        >
          <option value="Female">Female</option>
          <option value="Male">Male</option>
        </OutlinedSelect>

        <OutlinedInput
          label="Date of birth"
          type="date"
          value={form.dob}
          onChange={(e) => setForm((f) => ({ ...f, dob: e.target.value }))}
        />

        <OutlinedInput
          type="text"
          placeholder="Mother's tag"
          value={form.motherTag}
          onChange={(e) => setForm((f) => ({ ...f, motherTag: e.target.value }))}
        />

        <OutlinedInput
          type="number"
          min="0"
          placeholder="Purchase price (₹)"
          value={form.purchasePrice}
          onChange={(e) => setForm((f) => ({ ...f, purchasePrice: e.target.value }))}
        />

        <OutlinedSelect
          label="Status"
          value={form.status}
          onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="Active">Active</option>
          <option value="Dry">Dry</option>
          <option value="Sold">Sold</option>
          <option value="Dead">Dead</option>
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
            <span>Delete Record</span>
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
        title="Delete Animal"
        message="Remove this animal from the farm directory?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
