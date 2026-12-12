import { CalendarDays, Clock3, MapPin, Ticket } from "lucide-react";
import { getEventStatus } from "@/lib/booking-rules";
import type { EventItem } from "@/types";

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const categoryColors: Record<EventItem["category"], string> = {
  concert: "bg-rose-50 text-rose-700",
  conference: "bg-sky-50 text-sky-700",
  sports: "bg-emerald-50 text-emerald-700",
  theatre: "bg-amber-50 text-amber-700",
};

export function EventCard({ event, onBook }: EventCardProps) {
  const status = getEventStatus(event);
  const eventDate = new Date(event.dateTime);
  const date = eventDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = eventDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const isDisabled = status !== "upcoming";
  const statusLabel = status === "sold-out" ? "Sold out" : "Started";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
      <div className="relative h-2 bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400" />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${categoryColors[event.category]}`}
            >
              {event.category}
            </span>
            {isDisabled && (
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${status === "sold-out" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}
              >
                {statusLabel}
              </span>
            )}
          </div>
          <span className="text-xs font-bold tracking-[0.16em] text-slate-400">{event.code}</span>
        </div>
        <h3 className="mt-5 text-xl font-bold leading-tight tracking-tight text-slate-950">
          {event.name}
        </h3>
        <div className="mt-4 space-y-3 text-sm text-slate-500">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            {event.venue}
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            {date}
          </p>
          <p className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            {time}
          </p>
        </div>
        <div className="mt-auto border-t border-slate-100 pt-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                From
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-950">
                ₹{event.price.toFixed(2)}
                <span className="ml-1 text-sm font-medium text-slate-400">/ ticket</span>
              </p>
            </div>
            <p className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <Ticket className="h-4 w-4" aria-hidden="true" />
              {event.seatsAvailable} left
            </p>
          </div>
          <button
            onClick={() => onBook(event)}
            disabled={isDisabled}
            title={
              status === "sold-out"
                ? "This event is sold out"
                : status === "started"
                  ? "This event has already started"
                  : undefined
            }
            className={`mt-5 flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold transition ${isDisabled ? "cursor-not-allowed bg-slate-100 text-slate-400" : "bg-slate-950 text-white hover:bg-slate-800"}`}
          >
            {isDisabled ? statusLabel : "Book tickets"}
          </button>
        </div>
      </div>
    </article>
  );
}
