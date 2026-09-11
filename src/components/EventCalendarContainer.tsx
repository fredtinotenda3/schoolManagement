import EventCalendar from "./EventCalendar";
import EventList from "./EventList";

const EventCalendarContainer = async ({
  searchParams,
}: {
  searchParams: { [keys: string]: string | undefined };
}) => {
  const { date } = searchParams;
  return (
    <div className="bg-surface p-4 rounded-xl border border-hairline">
      <EventCalendar />
      <div className="flex items-center justify-between mt-4 mb-3">
        <h1 className="text-base font-semibold text-ink_text">Events</h1>
      </div>
      <div className="flex flex-col gap-3">
        <EventList dateParam={date} />
      </div>
    </div>
  );
};

export default EventCalendarContainer;
