import prisma from "@/lib/prisma";

const StudentAttendanceCard = async ({ id }: { id: string }) => {
  const attendance = await prisma.attendance.findMany({
    where: {
      studentId: id,
      date: {
        gte: new Date(new Date().getFullYear(), 0, 1),
      },
    },
  });

  const totalDays = attendance.length;
  const presentDays = attendance.filter((day) => day.present).length;
  const percentage = totalDays ? Math.round((presentDays / totalDays) * 100) : null;

  return (
    <div className="">
      <h1 className="text-xl font-semibold text-ink_text tabular-nums">
        {percentage !== null ? `${percentage}%` : "—"}
      </h1>
      <span className="text-sm text-ink_text-muted">
        {percentage !== null ? "Attendance (this year)" : "No attendance yet"}
      </span>
    </div>
  );
};

export default StudentAttendanceCard;
