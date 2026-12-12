import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, MapPin, Ticket, XCircle } from "lucide-react";
import { toast } from "sonner";
import { bookingApi } from "@/api/client";
import { AppLayout } from "@/components/AppLayout";
import { EmptyState } from "@/components/LoadingState";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { canCancelBooking } from "@/lib/booking-rules";
import type { Booking } from "@/types";

function BookingsContent() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  async function loadBookings(): Promise<void> {
    setIsLoading(true);
    try {
      setBookings(await bookingApi.listMine());
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not load your bookings.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadBookings();
  }, []);

  async function cancelBooking(booking: Booking): Promise<void> {
    if (!window.confirm(`Cancel your booking for ${booking.event.name}?`)) return;
    setCancellingId(booking.id);
    try {
      await bookingApi.cancel(booking.id);
      toast.success("Booking cancelled and seats returned.");
      await loadBookings();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "We could not cancel that booking.");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-amber-600">Your passage</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-[-0.04em] text-slate-950">My bookings</h1>
            <p className="mt-3 text-base text-slate-500">
              Everything you have planned, in one place.
            </p>
          </div>
          <div className="rounded-2xl bg-white px-5 py-3 shadow-sm ring-1 ring-slate-200/80">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
              Total bookings
            </p>
            <p className="mt-1 text-xl font-bold text-slate-950">{bookings.length}</p>
          </div>
        </div>
        <div className="mt-10 space-y-4">
          {isLoading ? (
            [1, 2].map((item) => (
              <div
                key={item}
                className="h-52 animate-pulse rounded-3xl bg-white ring-1 ring-slate-200/80"
              />
            ))
          ) : error ? (
            <EmptyState title="Bookings are unavailable" message={error} />
          ) : bookings.length === 0 ? (
            <EmptyState
              title="Your plans start here"
              message="Once you reserve a ticket, it will appear here with all the details you need."
            />
          ) : (
            bookings.map((booking) => {
              const eventDate = new Date(booking.event.dateTime);
              const canCancel = canCancelBooking(booking);
              return (
                <article
                  key={booking.id}
                  className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7"
                >
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <span
                        className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${booking.status === "confirmed" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}
                      >
                        {booking.status === "confirmed" ? (
                          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold tracking-tight text-slate-950">
                            {booking.event.name}
                          </h2>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${booking.status === "confirmed" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
                          >
                            {booking.status}
                          </span>
                        </div>
                        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                          <MapPin className="h-4 w-4" aria-hidden="true" />
                          {booking.event.venue}
                        </p>
                      </div>
                    </div>
                    {canCancel && (
                      <button
                        onClick={() => void cancelBooking(booking)}
                        disabled={cancellingId === booking.id}
                        className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                      </button>
                    )}
                  </div>
                  <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-center gap-3">
                      <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">
                          Event date
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-700">
                          {eventDate.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Ticket className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">
                          Tickets
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-700">{booking.tickets}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock3 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">
                          Total paid
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-700">
                          ₹{booking.totalPrice.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock3 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">
                          Booked at
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-700">
                          {new Date(booking.bookedAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export function BookingsPage() {
  return (
    <ProtectedRoute>
      <BookingsContent />
    </ProtectedRoute>
  );
}
