import prisma from "@/lib/prisma";
import {
  ShieldCheck,
  Presentation,
  GraduationCap,
  Users,
  type LucideIcon,
} from "lucide-react";

const typeMeta: Record<
  "admin" | "teacher" | "student" | "parent",
  { label: string; icon: LucideIcon }
> = {
  admin: { label: "Admins", icon: ShieldCheck },
  teacher: { label: "Teachers", icon: Presentation },
  student: { label: "Students", icon: GraduationCap },
  parent: { label: "Parents", icon: Users },
};

const UserCard = async ({
  type,
}: {
  type: "admin" | "teacher" | "student" | "parent";
}) => {
  const modelMap: Record<typeof type, any> = {
    admin: prisma.admin,
    teacher: prisma.teacher,
    student: prisma.student,
    parent: prisma.parent,
  };

  const data = await modelMap[type].count();
  const { label, icon: Icon } = typeMeta[type];

  return (
    <div className="flex-1 min-w-[150px] rounded-xl border border-hairline bg-surface p-4">
      <div className="flex items-center justify-between">
        <span className="w-9 h-9 rounded-lg bg-ink-50 flex items-center justify-center text-ink-700">
          <Icon size={18} strokeWidth={1.75} />
        </span>
        <span className="text-[11px] font-medium text-ink_text-muted">
          2024/25
        </span>
      </div>
      <h1 className="mt-4 text-2xl font-semibold text-ink_text tabular-nums">
        {data}
      </h1>
      <h2 className="text-sm text-ink_text-soft">{label}</h2>
    </div>
  );
};

export default UserCard;
