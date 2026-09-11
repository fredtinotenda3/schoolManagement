"use client";

import {
  deleteAnnouncement,
  deleteAssignment,
  deleteClass,
  deleteEvent,
  deleteExam,
  deleteLesson,
  deleteParent,
  deleteResult,
  deleteStudent,
  deleteSubject,
  deleteTeacher,
} from "@/lib/actions";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import { FormContainerProps } from "./FormContainer";

const deleteActionMap: {
  [key: string]: (
    currentState: { success: boolean; error: boolean },
    data: FormData
  ) => Promise<{ success: boolean; error: boolean }>;
} = {
  subject: deleteSubject,
  class: deleteClass,
  teacher: deleteTeacher,
  student: deleteStudent,
  exam: deleteExam,
  parent: deleteParent,
  lesson: deleteLesson,
  assignment: deleteAssignment,
  result: deleteResult,
  event: deleteEvent,
  announcement: deleteAnnouncement,
  // Attendance has no dedicated management page in this build - it is
  // seeded/viewed only, so there is intentionally no delete action wired
  // here yet. See FINAL_REPORT.md "Known limitations".
};

// USE LAZY LOADING

const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
  loading: () => <h1>Loading...</h1>,
});
const StudentForm = dynamic(() => import("./forms/StudentForm"), {
  loading: () => <h1>Loading...</h1>,
});
const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
  loading: () => <h1>Loading...</h1>,
});
const ClassForm = dynamic(() => import("./forms/ClassForm"), {
  loading: () => <h1>Loading...</h1>,
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: () => <h1>Loading...</h1>,
});
const ParentForm = dynamic(() => import("./forms/ParentForm"), {
  loading: () => <h1>Loading...</h1>,
});
const LessonForm = dynamic(() => import("./forms/LessonForm"), {
  loading: () => <h1>Loading...</h1>,
});
const AssignmentForm = dynamic(() => import("./forms/AssignmentForm"), {
  loading: () => <h1>Loading...</h1>,
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: () => <h1>Loading...</h1>,
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: () => <h1>Loading...</h1>,
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: () => <h1>Loading...</h1>,
});

const forms: {
  [key: string]: (
    setOpen: Dispatch<SetStateAction<boolean>>,
    type: "create" | "update",
    data?: any,
    relatedData?: any
  ) => JSX.Element;
} = {
  subject: (setOpen, type, data, relatedData) => (
    <SubjectForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  class: (setOpen, type, data, relatedData) => (
    <ClassForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  teacher: (setOpen, type, data, relatedData) => (
    <TeacherForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  student: (setOpen, type, data, relatedData) => (
    <StudentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  exam: (setOpen, type, data, relatedData) => (
    <ExamForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  parent: (setOpen, type, data, relatedData) => (
    <ParentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  lesson: (setOpen, type, data, relatedData) => (
    <LessonForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  assignment: (setOpen, type, data, relatedData) => (
    <AssignmentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  result: (setOpen, type, data, relatedData) => (
    <ResultForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  event: (setOpen, type, data, relatedData) => (
    <EventForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  announcement: (setOpen, type, data, relatedData) => (
    <AnnouncementForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
};

const FormModal = ({
  table,
  type,
  data,
  id,
  relatedData,
}: FormContainerProps & { relatedData?: any }) => {
  const size = type === "create" ? "w-8 h-8" : "w-7 h-7";
  const bgColor =
    type === "create"
      ? "bg-brass-100 text-brass-700 hover:bg-brass-100/70"
      : type === "update"
      ? "bg-ink-50 text-ink-700 hover:bg-ink-100"
      : "bg-seal-light text-seal hover:bg-seal-light/70";
  const Icon =
    type === "create" ? Plus : type === "update" ? Pencil : Trash2;

  const [open, setOpen] = useState(false);

  const deleteAction = deleteActionMap[table];

  const Form = () => {
    const [state, formAction] = useFormState(
      deleteAction ??
        (async () => ({ success: false, error: true })),
      {
        success: false,
        error: false,
      }
    );

    const router = useRouter();

    useEffect(() => {
      if (state.success) {
        toast(`${table} has been deleted!`);
        setOpen(false);
        router.refresh();
      }
    }, [state, router]);

    return type === "delete" && id ? (
      <form action={formAction} className="p-6 flex flex-col gap-4 items-center">
        <span className="w-11 h-11 rounded-full bg-seal-light flex items-center justify-center text-seal">
          <Trash2 size={20} strokeWidth={1.75} />
        </span>
        <input type="text | number" name="id" value={id} hidden readOnly />
        <span className="text-center font-medium text-ink_text">
          All data will be lost. Are you sure you want to delete this {table}?
        </span>
        {state.error && (
          <span className="text-seal text-center text-sm">
            Could not delete this {table}. It may still be referenced by
            other records, or you may not have permission.
          </span>
        )}
        <button className="bg-seal text-white py-2 px-5 rounded-lg border-none w-max font-medium text-sm hover:bg-seal/90 transition-colors">
          Delete
        </button>
      </form>
    ) : type === "create" || type === "update" ? (
      forms[table] ? (
        forms[table](setOpen, type, data, relatedData)
      ) : (
        <span className="p-4 block text-sm text-ink_text-soft">
          Managing {table} records isn&apos;t available yet.
        </span>
      )
    ) : (
      "Form not found!"
    );
  };

  return (
    <>
      <button
        aria-label={`${type} ${table}`}
        className={`${size} flex items-center justify-center rounded-full transition-colors ${bgColor}`}
        onClick={() => setOpen(true)}
      >
        <Icon size={type === "create" ? 16 : 14} strokeWidth={2} />
      </button>
      {open && (
        <div className="w-screen h-screen fixed left-0 top-0 bg-ink-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface p-5 rounded-xl shadow-pop relative w-full max-w-lg max-h-[85vh] overflow-y-auto scrollbar-thin">
            <Form />
            <button
              type="button"
              aria-label="Close"
              className="absolute top-4 right-4 text-ink_text-muted hover:text-ink_text"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FormModal;
