import { Filter, RotateCcw, Search } from "lucide-react";
import type { EventFilters } from "@/types";

interface FilterBarProps {
  filters: EventFilters;
  onChange: (filters: EventFilters) => void;
  onClear: () => void;
}

export function FilterBar({ filters, onChange, onClear }: FilterBarProps) {
  const update = (key: keyof EventFilters, value: string): void =>
    onChange({ ...filters, [key]: value });
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Filter className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-bold text-slate-950">Find your next event</span>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-400 transition hover:text-slate-950"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear filters
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2">
          <span className="sr-only">Search by event name</span>
          <Search
            className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            value={filters.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Search events by name"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
        </label>
        <label>
          <span className="sr-only">Venue</span>
          <input
            value={filters.venue}
            onChange={(event) => update("venue", event.target.value)}
            placeholder="Venue"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select
            value={filters.category}
            onChange={(event) => update("category", event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100"
          >
            <option value="">All categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-slate-500">From date</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => update("startDate", event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-slate-500">To date</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => update("endDate", event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
        </label>
        <label>
          <span className="sr-only">Minimum price</span>
          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(event) => update("minPrice", event.target.value)}
            placeholder="Min price"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
        </label>
        <label>
          <span className="sr-only">Maximum price</span>
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(event) => update("maxPrice", event.target.value)}
            placeholder="Max price"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
        </label>
      </div>
    </div>
  );
}
