import prisma from "@/lib/prisma";
import { CalendarDays } from "lucide-react";

const accentBorder = ["border-t-ink-700", "border-t-brass", "border-t-ledger"];

const EventList = async ({ dateParam }: { dateParam: string | undefined }) => {
  const date = dateParam ? new Date(dateParam) : new Date();

  const data = await prisma.event.findMany({
    where: {
      startTime: {
        gte: new Date(date.setHours(0, 0, 0, 0)),
        lte: new Date(date.setHours(23, 59, 59, 999)),
      },
    },
  });

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-2 py-6">
        <span className="w-9 h-9 rounded-full bg-ink-50 flex items-center justify-center text-ink-700">
          <CalendarDays size={16} strokeWidth={1.75} />
        </span>
        <p className="text-xs text-ink_text-muted">
          No events on this day.
        </p>
      </div>
    );
  }

  return data.map((event, i) => (
    <div
      className={`p-3.5 rounded-lg border border-hairline border-t-[3px] ${accentBorder[i % 3]}`}
      key={event.id}
    >
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-medium text-sm text-ink_text">{event.title}</h1>
        <span className="text-ink_text-muted text-[11px] shrink-0">
          {event.startTime.toLocaleTimeString("en-UK", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </span>
      </div>
      <p className="mt-1 text-ink_text-soft text-xs line-clamp-2">
        {event.description}
      </p>
    </div>
  ));
};

export default EventList;
