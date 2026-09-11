"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

const TableSearch = () => {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const value = (e.currentTarget[0] as HTMLInputElement).value;

    const params = new URLSearchParams(window.location.search);
    params.set("search", value);
    router.push(`${window.location.pathname}?${params}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full md:w-auto flex items-center gap-2 text-sm rounded-lg border border-hairline bg-canvas px-3 py-2 focus-within:border-ink-500 transition-colors"
    >
      <Search size={15} className="text-ink_text-muted shrink-0" />
      <input
        type="text"
        placeholder="Search…"
        className="w-full md:w-[200px] bg-transparent outline-none placeholder:text-ink_text-muted"
      />
    </form>
  );
};

export default TableSearch;
