import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import {
  LayoutDashboard,
  Presentation,
  GraduationCap,
  Users,
  BookOpen,
  School,
  NotebookPen,
  FileCheck2,
  ClipboardList,
  Award,
  CalendarCheck2,
  CalendarDays,
  MessageSquare,
  Megaphone,
  CircleUserRound,
  Settings,
  LogOut,
  type LucideIcon,
} from "lucide-react";

// Grouping the same routes/permissions into named sections turns a
// single long list into a legible map of the platform. Routes,
// hrefs, and the `visible` RBAC arrays are unchanged from the
// original build -- this only changes presentation and grouping.
const menuGroups: {
  title: string;
  items: {
    icon: LucideIcon;
    label: string;
    href: string;
    visible: string[];
  }[];
}[] = [
  {
    title: "Overview",
    items: [
      {
        icon: LayoutDashboard,
        label: "Home",
        href: "/",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
  {
    title: "People",
    items: [
      {
        icon: Presentation,
        label: "Teachers",
        href: "/list/teachers",
        visible: ["admin", "teacher"],
      },
      {
        icon: GraduationCap,
        label: "Students",
        href: "/list/students",
        visible: ["admin", "teacher"],
      },
      {
        icon: Users,
        label: "Parents",
        href: "/list/parents",
        visible: ["admin", "teacher"],
      },
    ],
  },
  {
    title: "Academics",
    items: [
      {
        icon: BookOpen,
        label: "Subjects",
        href: "/list/subjects",
        visible: ["admin"],
      },
      {
        icon: School,
        label: "Classes",
        href: "/list/classes",
        visible: ["admin", "teacher"],
      },
      {
        icon: NotebookPen,
        label: "Lessons",
        href: "/list/lessons",
        visible: ["admin", "teacher"],
      },
      {
        icon: FileCheck2,
        label: "Exams",
        href: "/list/exams",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: ClipboardList,
        label: "Assignments",
        href: "/list/assignments",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: Award,
        label: "Results",
        href: "/list/results",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: CalendarCheck2,
        label: "Attendance",
        href: "/list/attendance",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        icon: CalendarDays,
        label: "Events",
        href: "/list/events",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: MessageSquare,
        label: "Messages",
        href: "/list/messages",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: Megaphone,
        label: "Announcements",
        href: "/list/announcements",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        icon: CircleUserRound,
        label: "Profile",
        href: "/profile",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: Settings,
        label: "Settings",
        href: "/settings",
        visible: ["admin", "teacher", "student", "parent"],
      },
      {
        icon: LogOut,
        label: "Logout",
        href: "/logout",
        visible: ["admin", "teacher", "student", "parent"],
      },
    ],
  },
];

const Menu = async () => {
  const user = await currentUser();
  const role = user?.publicMetadata.role as string;

  return (
    <nav className="mt-2 flex flex-col gap-6 text-sm">
      {menuGroups.map((group) => {
        const visibleItems = group.items.filter((item) =>
          item.visible.includes(role)
        );
        if (visibleItems.length === 0) return null;

        return (
          <div className="flex flex-col gap-1" key={group.title}>
            <span className="hidden lg:block px-3 text-[11px] font-medium text-white/40 mb-1">
              {group.title}
            </span>
            {visibleItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  href={item.href}
                  key={item.label}
                  className="group flex items-center justify-center lg:justify-start gap-3 rounded-lg px-3 py-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Icon size={18} strokeWidth={1.75} className="shrink-0" />
                  <span className="hidden lg:block">{item.label}</span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
};

export default Menu;
