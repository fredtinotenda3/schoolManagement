import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { Search, Bell, MessageSquare } from "lucide-react";

const Navbar = async () => {
  const user = await currentUser();
  const role = user?.publicMetadata?.role as string | undefined;
  const name =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Account";

  return (
    <div className="flex items-center justify-between gap-4 border-b border-hairline bg-surface/80 px-4 py-3 backdrop-blur">
      {/* SEARCH */}
      <label className="hidden md:flex items-center gap-2 text-sm rounded-lg border border-hairline bg-canvas px-3 py-2 w-full max-w-[280px] focus-within:border-ink-500 transition-colors">
        <Search size={15} className="text-ink_text-muted shrink-0" />
        <input
          type="text"
          placeholder="Search students, staff, classes…"
          className="w-full bg-transparent outline-none text-ink_text placeholder:text-ink_text-muted"
        />
      </label>

      {/* ICONS + USER */}
      <div className="flex items-center gap-2 justify-end w-full md:w-auto">
        <button
          type="button"
          aria-label="Messages"
          className="relative w-9 h-9 flex items-center justify-center rounded-full text-ink_text-soft hover:bg-canvas transition-colors"
        >
          <MessageSquare size={18} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          aria-label="Announcements"
          className="relative w-9 h-9 flex items-center justify-center rounded-full text-ink_text-soft hover:bg-canvas transition-colors"
        >
          <Bell size={18} strokeWidth={1.75} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brass border border-surface" />
        </button>

        <div className="hidden sm:flex flex-col items-end pl-2 pr-1 border-l border-hairline ml-1">
          <span className="text-xs font-semibold leading-4 text-ink_text">
            {name}
          </span>
          <span className="text-[11px] leading-4 text-ink_text-muted capitalize">
            {role}
          </span>
        </div>
        <UserButton />
      </div>
    </div>
  );
};

export default Navbar;
