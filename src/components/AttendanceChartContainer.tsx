import AttendanceChart from "./AttendanceChart";
import prisma from "@/lib/prisma";
import { MoreHorizontal } from "lucide-react";

const AttendanceChartContainer = async () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const lastMonday = new Date(today);
  lastMonday.setDate(today.getDate() - daysSinceMonday);

  const resData = await prisma.attendance.findMany({
    where: {
      date: {
        gte: lastMonday,
      },
    },
    select: {
      date: true,
      present: true,
    },
  });

  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const attendanceMap: { [key: string]: { present: number; absent: number } } =
    {
      Mon: { present: 0, absent: 0 },
      Tue: { present: 0, absent: 0 },
      Wed: { present: 0, absent: 0 },
      Thu: { present: 0, absent: 0 },
      Fri: { present: 0, absent: 0 },
    };

  resData.forEach((item) => {
    const itemDate = new Date(item.date);
    const dayOfWeek = itemDate.getDay();

    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      const dayName = daysOfWeek[dayOfWeek - 1];

      if (item.present) {
        attendanceMap[dayName].present += 1;
      } else {
        attendanceMap[dayName].absent += 1;
      }
    }
  });

  const data = daysOfWeek.map((day) => ({
    name: day,
    present: attendanceMap[day].present,
    absent: attendanceMap[day].absent,
  }));

  const hasAnyRecords = resData.length > 0;

  return (
    <div className="bg-surface rounded-xl border border-hairline p-4 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <h1 className="text-base font-semibold text-ink_text">
          Attendance This Week
        </h1>
        <button
          type="button"
          aria-label="More options"
          className="text-ink_text-muted hover:text-ink_text"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
      {hasAnyRecords ? (
        <AttendanceChart data={data} />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-1 py-8">
          <p className="text-sm font-medium text-ink_text">
            No attendance recorded this week yet
          </p>
          <p className="text-xs text-ink_text-muted max-w-[220px]">
            Once teachers start marking attendance, the daily present/absent
            breakdown will appear here.
          </p>
        </div>
      )}
    </div>
  );
};

export default AttendanceChartContainer;
