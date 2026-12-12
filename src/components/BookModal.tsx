import { useState } from "react";
import { ArrowRight, Minus, Plus, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/Modal";
import { eventApi } from "@/api/client";
import { validateTicketCount } from "@/lib/booking-rules";
import type { EventItem } from "@/types";

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onBooked: (message: string) => void;
}

export function BookModal({ event, onClose, onBooked }: BookModalProps) {
  const [tickets, setTickets] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const quantity = Number(tickets) || 0;

  function updateQuantity(next: number): void {
    setTickets(String(Math.min(event.seatsAvailable, Math.max(1, next))));
    setError(null);
  }

  async function submit(): Promise<void> {
    const validationError = validateTicketCount(tickets, event.seatsAvailable);
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsSubmitting(true);
    try {
      await eventApi.book(event.id, Number(tickets));
      onBooked(`${quantity} ticket${quantity === 1 ? "" : "s"} booked for ${event.name}.`);
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "We could not complete that booking.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="Reserve your seats"
      description="Your tickets will be held as soon as the booking is confirmed."
      onClose={onClose}
    >
      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-bold text-slate-950">{event.name}</p>
            <p className="mt-1 text-sm text-slate-500">
              {event.venue} · {event.seatsAvailable} seats available
            </p>
          </div>
        </div>
      </div>
      <div className="mt-6">
        <label htmlFor="ticket-count" className="text-sm font-bold text-slate-700">
          Number of tickets
        </label>
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => updateQuantity(quantity - 1)}
            disabled={quantity <= 1}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Decrease tickets"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <input
            id="ticket-count"
            type="number"
            min="1"
            max={event.seatsAvailable}
            step="1"
            value={tickets}
            onChange={(input) => {
              setTickets(input.target.value);
              setError(null);
            }}
            className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-center text-lg font-bold text-slate-950 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100"
            aria-describedby={error ? "ticket-error" : undefined}
          />
          <button
            type="button"
            onClick={() => updateQuantity(quantity + 1)}
            disabled={quantity >= event.seatsAvailable}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Increase tickets"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {error && (
          <p id="ticket-error" className="mt-2 text-sm font-semibold text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
        <span className="text-sm text-slate-500">Total</span>
        <span className="text-2xl font-bold text-slate-950">
          ₹{(Math.max(0, quantity) * event.price).toFixed(2)}
        </span>
      </div>
      <button
        onClick={submit}
        disabled={isSubmitting}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Confirming..." : "Confirm booking"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </Modal>
  );
}
