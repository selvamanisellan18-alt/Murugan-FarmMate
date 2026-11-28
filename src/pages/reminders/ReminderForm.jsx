import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteReminder, saveReminder } from '../../services/reminderService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { OutlinedInput, OutlinedTextarea } from '../../components/common/OutlinedField';
import { getTodayISO } from '../../utils/dateHelpers';

export default function ReminderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { reminders, farmId } = useFarmData();
  const toast = useToast();

  const isEdit = Boolean(id && id !== 'new');
  const existing = isEdit ? reminders.find((r) => r.id === id) : null;

  const [form, setForm] = useState({
    title: '',
    dueDate: getTodayISO(),
    note: '',
  });
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title || '',
        dueDate: existing.dueDate || getTodayISO(),
        note: existing.note || '',
      });
    }
  }, [existing]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Please enter what the reminder is for.');
      return;
    }
    if (!form.dueDate) {
      toast.error('Please select a due date.');
      return;
    }
    setSaving(true);
    try {
      await saveReminder(
        farmId,
        {
          ...form,
          sourceType: existing?.sourceType || 'custom',
          sourceId: existing?.sourceId || null,
          isDone: existing?.isDone || false,
        },
        user,
        isEdit ? id : null
      );
      toast.success(isEdit ? 'Reminder updated.' : 'Reminder saved.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not save reminder.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    setConfirmOpen(false);
    try {
      await deleteReminder(farmId, id, user);
      toast.success('Reminder deleted.');
      navigate(-1);
    } catch (err) {
      toast.error(err?.message || 'Could not delete reminder.');
    }
  }

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="space-y-3.5 pb-24">
        <OutlinedInput
          type="text"
          placeholder="What (e.g. Hoof trimming, Insurance renew...)"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        />

        <OutlinedInput
          label="Date"
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
        />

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
            <span>Delete Reminder</span>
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
        title="Delete Reminder"
        message="Remove this reminder?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
