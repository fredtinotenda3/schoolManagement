import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import FormContainer from "@/components/FormContainer";
import Performance from "@/components/Performance";
import StudentAttendanceCard from "@/components/StudentAttendanceCard";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { Class, Student } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Droplet,
  Calendar,
  Mail,
  Phone,
  CalendarCheck2,
  School,
  NotebookPen,
  BookOpenCheck,
  Presentation,
  FileCheck2,
  ClipboardList,
  Award,
} from "lucide-react";

const SingleStudentPage = async ({
  params: { id },
}: {
  params: { id: string };
}) => {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const student:
    | (Student & {
        class: Class & { _count: { lessons: number } };
      })
    | null = await prisma.student.findUnique({
    where: { id },
    include: {
      class: { include: { _count: { select: { lessons: true } } } },
    },
  });

  if (!student) {
    return notFound();
  }

  return (
    <div className="flex-1 p-4 flex flex-col gap-4 xl:flex-row">
      {/* LEFT */}
      <div className="w-full xl:w-2/3 flex flex-col gap-4">
        {/* TOP */}
        <div className="flex flex-col lg:flex-row gap-4">
          {/* PROFILE HEADER CARD */}
          <div className="bg-ink-700 py-6 px-5 rounded-xl flex-1 flex gap-5">
            <Image
              src={student.img || "/noAvatar.png"}
              alt=""
              width={104}
              height={104}
              className="w-24 h-24 rounded-full object-cover border-2 border-white/20 shrink-0"
            />
            <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-semibold text-white">
                  {student.name} {student.surname}
                </h1>
                {role === "admin" && (
                  <FormContainer table="student" type="update" data={student} />
                )}
              </div>
              <p className="text-sm text-white/60">
                Grade {student.class.name[0]} · Class {student.class.name}
              </p>
              <div className="flex items-center gap-x-5 gap-y-2 flex-wrap text-xs font-medium text-white/80">
                <div className="flex items-center gap-1.5">
                  <Droplet size={13} />
                  <span>{student.bloodType}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar size={13} />
                  <span>
                    {new Intl.DateTimeFormat("en-GB").format(student.birthday)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail size={13} />
                  <span>{student.email || "—"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone size={13} />
                  <span>{student.phone || "—"}</span>
                </div>
              </div>
            </div>
          </div>
          {/* SMALL CARDS */}
          <div className="flex-1 grid grid-cols-2 gap-4">
            <div className="bg-surface border border-hairline p-4 rounded-xl flex gap-3 items-start">
              <span className="w-9 h-9 rounded-lg bg-ink-50 flex items-center justify-center text-ink-700 shrink-0">
                <CalendarCheck2 size={17} strokeWidth={1.75} />
              </span>
              <Suspense fallback={<span className="text-sm text-ink_text-muted">Loading…</span>}>
                <StudentAttendanceCard id={student.id} />
              </Suspense>
            </div>
            <div className="bg-surface border border-hairline p-4 rounded-xl flex gap-3 items-start">
              <span className="w-9 h-9 rounded-lg bg-brass-50 flex items-center justify-center text-brass-700 shrink-0">
                <School size={17} strokeWidth={1.75} />
              </span>
              <div>
                <h1 className="text-xl font-semibold text-ink_text tabular-nums">
                  {student.class.name.charAt(0)}th
                </h1>
                <span className="text-sm text-ink_text-muted">Grade</span>
              </div>
            </div>
            <div className="bg-surface border border-hairline p-4 rounded-xl flex gap-3 items-start">
              <span className="w-9 h-9 rounded-lg bg-ledger-light flex items-center justify-center text-ledger shrink-0">
                <NotebookPen size={17} strokeWidth={1.75} />
              </span>
              <div>
                <h1 className="text-xl font-semibold text-ink_text tabular-nums">
                  {student.class._count.lessons}
                </h1>
                <span className="text-sm text-ink_text-muted">Lessons</span>
              </div>
            </div>
            <div className="bg-surface border border-hairline p-4 rounded-xl flex gap-3 items-start">
              <span className="w-9 h-9 rounded-lg bg-seal-light flex items-center justify-center text-seal shrink-0">
                <BookOpenCheck size={17} strokeWidth={1.75} />
              </span>
              <div>
                <h1 className="text-xl font-semibold text-ink_text">
                  {student.class.name}
                </h1>
                <span className="text-sm text-ink_text-muted">Class</span>
              </div>
            </div>
          </div>
        </div>
        {/* SCHEDULE */}
        <div className="bg-surface border border-hairline rounded-xl p-4 h-[800px] flex flex-col">
          <h1 className="font-semibold text-ink_text mb-2">
            Student&apos;s Schedule
          </h1>
          <div className="flex-1 min-h-0">
            <BigCalendarContainer type="classId" id={student.class.id} />
          </div>
        </div>
      </div>
      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-4">
        <div className="bg-surface border border-hairline p-4 rounded-xl">
          <h1 className="text-base font-semibold text-ink_text">Shortcuts</h1>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium">
            <Link
              className="flex items-center gap-2 p-2.5 rounded-lg bg-ink-50 text-ink-700 hover:bg-ink-100 transition-colors"
              href={`/list/lessons?classId=${student.class.id}`}
            >
              <NotebookPen size={14} /> Lessons
            </Link>
            <Link
              className="flex items-center gap-2 p-2.5 rounded-lg bg-brass-50 text-brass-700 hover:bg-brass-100 transition-colors"
              href={`/list/teachers?classId=${student.class.id}`}
            >
              <Presentation size={14} /> Teachers
            </Link>
            <Link
              className="flex items-center gap-2 p-2.5 rounded-lg bg-seal-light text-seal hover:bg-seal-light/70 transition-colors"
              href={`/list/exams?classId=${student.class.id}`}
            >
              <FileCheck2 size={14} /> Exams
            </Link>
            <Link
              className="flex items-center gap-2 p-2.5 rounded-lg bg-ink-50 text-ink-700 hover:bg-ink-100 transition-colors"
              href={`/list/assignments?classId=${student.class.id}`}
            >
              <ClipboardList size={14} /> Assignments
            </Link>
            <Link
              className="flex items-center gap-2 p-2.5 rounded-lg bg-ledger-light text-ledger hover:bg-ledger-light/70 transition-colors col-span-2"
              href={`/list/results?studentId=${student.id}`}
            >
              <Award size={14} /> Results
            </Link>
          </div>
        </div>
        <Performance studentId={student.id} />
        <Announcements />
      </div>
    </div>
  );
};

export default SingleStudentPage;
