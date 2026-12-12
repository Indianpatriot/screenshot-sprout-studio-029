import { useEffect, useMemo, useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { eventApi } from "@/api/client";
import { AppLayout } from "@/components/AppLayout";
import { BookModal } from "@/components/BookModal";
import { EmptyState, EventGridSkeleton } from "@/components/LoadingState";
import { EventCard } from "@/components/EventCard";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { FilterBar } from "@/components/FilterBar";
import { useDebounce } from "@/hooks/use-debounce";
import { useAuth } from "@/context/AuthContext";
import type { EventFilters, EventItem } from "@/types";

const initialFilters: EventFilters = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

export function DashboardPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState(initialFilters);
  const debouncedFilters = useDebounce(filters, 350);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasFilters = useMemo(
    () => Object.values(debouncedFilters).some(Boolean),
    [debouncedFilters],
  );

  async function loadEvents(): Promise<void> {
    setIsLoading(true);
    setError(null);
    try {
      setEvents(await eventApi.list(hasFilters ? debouncedFilters : undefined));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not load events.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    void loadEvents();
  }, [debouncedFilters, hasFilters, user]);

  function handleBooked(message: string): void {
    setSelectedEvent(null);
    toast.success(message);
    void loadEvents();
  }

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
          <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 shadow-2xl shadow-slate-900/10 sm:px-10 sm:py-14 lg:px-16">
            <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-amber-400/20 blur-3xl" />
            <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />
            <div className="relative max-w-2xl">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Curated for your calendar
              </p>
              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-[-0.04em] text-white sm:text-5xl">
                Find a reason to look forward to the week.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                The city is full of unforgettable moments. Browse the lineup and reserve your place
                before it disappears.
              </p>
            </div>
          </section>
          <div className="mt-8">
            <FilterBar
              filters={filters}
              onChange={setFilters}
              onClear={() => setFilters(initialFilters)}
            />
          </div>
          <div className="mt-12 flex items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.15em] text-amber-600">
                <Compass className="h-4 w-4" aria-hidden="true" /> Explore events
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                What's happening next
              </h2>
            </div>
            {!isLoading && !error && (
              <p className="text-sm font-semibold text-slate-400">
                {events.length} {events.length === 1 ? "event" : "events"}
              </p>
            )}
          </div>
          <div className="mt-6">
            {isLoading ? (
              <EventGridSkeleton />
            ) : error ? (
              <EmptyState title="Events are taking a moment" message={error} />
            ) : events.length === 0 ? (
              <EmptyState
                title="No events match those filters"
                message="Try widening your search or clearing a filter to see more of what's on."
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} onBook={setSelectedEvent} />
                ))}
              </div>
            )}
          </div>
        </div>
        {selectedEvent && (
          <BookModal
            event={selectedEvent}
            onClose={() => setSelectedEvent(null)}
            onBooked={handleBooked}
          />
        )}
      </AppLayout>
    </ProtectedRoute>
  );
}
