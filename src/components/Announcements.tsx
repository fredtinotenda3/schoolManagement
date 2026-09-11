import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { Megaphone } from "lucide-react";

const accentBars = ["border-ink-700", "border-brass", "border-ledger"];
const chipBg = ["bg-ink-50", "bg-brass-50", "bg-ledger-light"];

const Announcements = async () => {
  const { userId, sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const roleConditions = {
    teacher: { lessons: { some: { teacherId: userId! } } },
    student: { students: { some: { id: userId! } } },
    parent: { students: { some: { parentId: userId! } } },
  };

  const data = await prisma.announcement.findMany({
    take: 3,
    orderBy: { date: "desc" },
    where: {
      ...(role !== "admin" && {
        OR: [
          { classId: null },
          { class: roleConditions[role as keyof typeof roleConditions] || {} },
        ],
      }),
    },
  });

  return (
    <div className="bg-surface p-4 rounded-xl border border-hairline">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-ink_text">
          Announcements
        </h1>
        <span className="text-xs font-medium text-ink-700 cursor-pointer hover:underline">
          View all
        </span>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center gap-2 py-8">
          <span className="w-10 h-10 rounded-full bg-ink-50 flex items-center justify-center text-ink-700">
            <Megaphone size={18} strokeWidth={1.75} />
          </span>
          <p className="text-sm text-ink_text-soft">
            No announcements right now.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 mt-4">
          {data.map((item, i) => (
            <div
              key={item.id}
              className={`rounded-lg border-l-[3px] ${accentBars[i % 3]} ${chipBg[i % 3]} p-3`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-medium text-sm text-ink_text">
                  {item.title}
                </h2>
                <span className="shrink-0 text-[11px] text-ink_text-muted bg-surface rounded-md px-1.5 py-0.5">
                  {new Intl.DateTimeFormat("en-GB").format(item.date)}
                </span>
              </div>
              <p className="text-xs text-ink_text-soft mt-1 line-clamp-2">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Announcements;
