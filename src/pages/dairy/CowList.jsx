import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PawPrint, Plus, Rabbit, Search } from 'lucide-react';
import { useFarmData } from '../../context/FarmDataContext';
import FilterPills from '../../components/common/FilterPills';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import { formatDisplayDate } from '../../utils/dateHelpers';

const STATUS_OPTIONS = ['Active', 'Dry', 'Sold', 'Dead'];

const STATUS_BADGE = {
  Active: 'bg-emerald-100 text-emerald-800',
  Dry: 'bg-amber-100 text-amber-800',
  Sold: 'bg-sky-100 text-sky-800',
  Dead: 'bg-rose-100 text-rose-800',
};

export default function CowList({ species = 'Cow' }) {
  const navigate = useNavigate();
  const { animals } = useFarmData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Active');

  const isGoat = species === 'Goat';
  const basePath = isGoat ? '/goats' : '/dairy';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return animals
      .filter((a) => (a.species || 'Cow') === species)
      .filter((a) => a.status === statusFilter)
      .filter((a) => {
        if (!q) return true;
        return (
          String(a.tagNo || '').toLowerCase().includes(q) ||
          String(a.name || '').toLowerCase().includes(q) ||
          String(a.breed || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => String(a.tagNo || '').localeCompare(String(b.tagNo || '')));
  }, [animals, species, statusFilter, search]);

  return (
    <div className="space-y-3 pb-24">
      <div className="relative">
        <Search className="pointer-events-none absolute top-3 left-3.5 h-4.5 w-4.5 text-[var(--text-muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tag, name, breed"
          className="w-full rounded-xl border border-[#d4dad1] bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[var(--primary)]"
        />
      </div>

      <FilterPills options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />

      {filtered.length === 0 ? (
        <EmptyState
          icon={isGoat ? Rabbit : PawPrint}
          title={`No ${isGoat ? 'goats' : 'cows'} here yet.`}
          subtitle={`Tap "+ Add ${isGoat ? 'goat' : 'cow'}" below to register one.`}
        />
      ) : (
        <div className="space-y-2.5 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
          {filtered.map((animal) => (
            <button
              key={animal.id}
              type="button"
              onClick={() => navigate(`${basePath}/animal/${animal.id}`)}
              className="flex w-full items-center justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 text-left shadow-2xs active:bg-black/[0.02]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-bold text-[var(--primary-text)]">
                    #{animal.tagNo || 'No Tag'}
                  </span>
                  <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                    {animal.name || animal.breed || species}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                  <span>{animal.breed || 'Breed N/A'}</span>
                  <span>·</span>
                  <span>{animal.gender || 'Female'}</span>
                  {animal.dob && (
                    <>
                      <span>·</span>
                      <span>DOB {formatDisplayDate(animal.dob)}</span>
                    </>
                  )}
                </div>
                {animal.createdBy?.name && (
                  <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                    Added by {animal.createdBy.name}
                  </div>
                )}
              </div>

              <span
                className={`ml-3 shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  STATUS_BADGE[animal.status] || 'bg-gray-100 text-gray-700'
                }`}
              >
                {animal.status}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-20">
        <FloatingActionBtn
          icon={Plus}
          label={isGoat ? 'Add goat' : 'Add cow'}
          onClick={() => navigate(`${basePath}/animal/new`)}
        />
      </div>
    </div>
  );
}
