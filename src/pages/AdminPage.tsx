import { useEffect, useState, type FormEvent } from "react";
import { Edit3, Plus, Trash2, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { eventApi } from "@/api/client";
import { AppLayout } from "@/components/AppLayout";
import { Modal } from "@/components/Modal";
import { EmptyState } from "@/components/LoadingState";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { EVENT_CATEGORIES, type EventCategory, type EventItem, type EventPayload } from "@/types";

const emptyForm: EventPayload = {
  code: "",
  name: "",
  venue: "",
  category: "concert",
  dateTime: "",
  price: 0,
  seatsAvailable: 0,
};

function toInputDate(isoDate: string): string {
  const date = new Date(isoDate);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function AdminContent() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [form, setForm] = useState<EventPayload>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [seats, setSeats] = useState("1");

  async function loadEvents(): Promise<void> {
    setIsLoading(true);
    try {
      setEvents(await eventApi.list());
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not load events.");
    } finally {
      setIsLoading(false);
    }
  }
  useEffect(() => {
    void loadEvents();
  }, []);

  function openCreate(): void {
    setEditingEvent(null);
    setForm(emptyForm);
    setFormError(null);
    setFormOpen(true);
  }
  function openEdit(event: EventItem): void {
    setEditingEvent(event);
    setForm({
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toInputDate(event.dateTime),
      price: event.price,
      seatsAvailable: event.seatsAvailable,
    });
    setFormError(null);
    setFormOpen(true);
  }
  function updateForm(key: keyof EventPayload, value: string): void {
    setForm(
      (current) =>
        ({
          ...current,
          [key]: key === "price" || key === "seatsAvailable" ? Number(value) : value,
        }) as EventPayload,
    );
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (
      !form.code.trim() ||
      !form.name.trim() ||
      !form.venue.trim() ||
      !form.dateTime ||
      form.price < 0 ||
      form.seatsAvailable < 0
    ) {
      setFormError("Complete every field with valid values before saving.");
      return;
    }
    setSaving(true);
    setFormError(null);
    const payload = {
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      dateTime: new Date(form.dateTime).toISOString(),
    };
    try {
      if (editingEvent) await eventApi.update(editingEvent.id, payload);
      else await eventApi.create(payload);
      toast.success(editingEvent ? "Event updated." : "Event created.");
      setFormOpen(false);
      await loadEvents();
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "The event could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(event: EventItem): Promise<void> {
    if (!window.confirm(`Delete ${event.name}? This cannot be undone.`)) return;
    try {
      await eventApi.remove(event.id);
      toast.success("Event deleted.");
      await loadEvents();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "The event could not be deleted.");
    }
  }
  async function addSeats(): Promise<void> {
    const count = Number(seats);
    if (!Number.isInteger(count) || count < 1) {
      toast.error("Seats must be a whole number of at least 1.");
      return;
    }
    if (!seatsEvent) return;
    try {
      await eventApi.addSeats(seatsEvent.id, count);
      toast.success(`${count} seats added.`);
      setSeatsEvent(null);
      setSeats("1");
      await loadEvents();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Seats could not be added.");
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-amber-600">
              Operations
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-[-0.04em] text-slate-950">
              Admin studio
            </h1>
            <p className="mt-3 text-base text-slate-500">
              Keep the calendar fresh and every seat accounted for.
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add event
          </button>
        </div>
        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          {isLoading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-16 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : error ? (
            <div className="p-6">
              <EmptyState title="Events are unavailable" message={error} />
            </div>
          ) : events.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="Your calendar is empty"
                message="Create the first event to start selling tickets."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="border-b border-slate-100 bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      Event
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      Date
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      Price
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      Seats
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((event) => (
                    <tr key={event.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-xs font-bold text-amber-800">
                            {event.code.slice(0, 2)}
                          </span>
                          <div>
                            <p className="font-bold text-slate-950">{event.name}</p>
                            <p className="mt-1 text-xs text-slate-400">
                              {event.code} · {event.venue}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-600">
                        {new Date(event.dateTime).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-slate-700">
                        ₹{event.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-slate-700">
                        {event.seatsAvailable}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => setSeatsEvent(event)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-700"
                            title="Add seats"
                            aria-label={`Add seats to ${event.name}`}
                          >
                            <UsersRound className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            onClick={() => openEdit(event)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-950"
                            title="Edit event"
                            aria-label={`Edit ${event.name}`}
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            onClick={() => void deleteEvent(event)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            title="Delete event"
                            aria-label={`Delete ${event.name}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {formOpen && (
        <Modal
          title={editingEvent ? "Edit event" : "Add event"}
          description="Give guests the details they need to make plans."
          onClose={() => setFormOpen(false)}
          wide
        >
          <form onSubmit={saveEvent} className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="field-label">Event code</span>
              <input
                value={form.code}
                onChange={(event) => updateForm("code", event.target.value)}
                placeholder="SUMMER-26"
                className="field-input"
              />
            </label>
            <label>
              <span className="field-label">Category</span>
              <select
                value={form.category}
                onChange={(event) => updateForm("category", event.target.value)}
                className="field-input"
              >
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-2">
              <span className="field-label">Event name</span>
              <input
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder="Event name"
                className="field-input"
              />
            </label>
            <label>
              <span className="field-label">Venue</span>
              <input
                value={form.venue}
                onChange={(event) => updateForm("venue", event.target.value)}
                placeholder="Venue"
                className="field-input"
              />
            </label>
            <label>
              <span className="field-label">Date and time</span>
              <input
                type="datetime-local"
                value={form.dateTime}
                onChange={(event) => updateForm("dateTime", event.target.value)}
                className="field-input"
              />
            </label>
            <label>
              <span className="field-label">Ticket price</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) => updateForm("price", event.target.value)}
                className="field-input"
              />
            </label>
            <label>
              <span className="field-label">Seats available</span>
              <input
                type="number"
                min="0"
                step="1"
                value={form.seatsAvailable}
                onChange={(event) => updateForm("seatsAvailable", event.target.value)}
                className="field-input"
              />
            </label>
            {formError && (
              <p
                className="sm:col-span-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                role="alert"
              >
                {formError}
              </p>
            )}
            <div className="flex justify-end gap-3 sm:col-span-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : editingEvent ? "Save changes" : "Create event"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {seatsEvent && (
        <Modal
          title="Add seats"
          description={`Increase capacity for ${seatsEvent.name}.`}
          onClose={() => setSeatsEvent(null)}
        >
          <label>
            <span className="field-label">Seats to add</span>
            <input
              type="number"
              min="1"
              step="1"
              value={seats}
              onChange={(event) => setSeats(event.target.value)}
              className="field-input"
              autoFocus
            />
          </label>
          <button
            onClick={() => void addSeats()}
            className="mt-6 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white"
          >
            Add seats
          </button>
        </Modal>
      )}
    </AppLayout>
  );
}

export function AdminPage() {
  return (
    <ProtectedRoute adminOnly>
      <AdminContent />
    </ProtectedRoute>
  );
}
