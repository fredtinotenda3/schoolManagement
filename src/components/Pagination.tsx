"use client";

import { ITEM_PER_PAGE } from "@/lib/settings";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

const Pagination = ({ page, count }: { page: number; count: number }) => {
  const router = useRouter();

  const hasPrev = ITEM_PER_PAGE * (page - 1) > 0;
  const hasNext = ITEM_PER_PAGE * (page - 1) + ITEM_PER_PAGE < count;
  const totalPages = Math.max(1, Math.ceil(count / ITEM_PER_PAGE));

  const changePage = (newPage: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", newPage.toString());
    router.push(`${window.location.pathname}?${params}`);
  };

  return (
    <div className="pt-4 mt-2 border-t border-hairline flex items-center justify-between text-ink_text-soft">
      <span className="hidden sm:block text-xs text-ink_text-muted">
        {count === 0
          ? "No records"
          : `Showing ${ITEM_PER_PAGE * (page - 1) + 1}–${Math.min(
              ITEM_PER_PAGE * page,
              count
            )} of ${count}`}
      </span>
      <div className="flex items-center gap-1 ml-auto">
        <button
          disabled={!hasPrev}
          aria-label="Previous page"
          className="w-8 h-8 flex items-center justify-center rounded-md text-ink_text-soft hover:bg-canvas disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
          onClick={() => changePage(page - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: totalPages }, (_, index) => {
          const pageIndex = index + 1;
          // Keep the pager compact on long tables: always show the
          // first, last, current, and neighbours of current.
          const isEdge = pageIndex === 1 || pageIndex === totalPages;
          const isNear = Math.abs(pageIndex - page) <= 1;
          if (!isEdge && !isNear && totalPages > 7) {
            if (pageIndex === 2 || pageIndex === totalPages - 1) {
              return (
                <span key={pageIndex} className="px-1 text-xs text-ink_text-muted">
                  …
                </span>
              );
            }
            return null;
          }
          return (
            <button
              key={pageIndex}
              className={`w-8 h-8 text-xs font-medium rounded-md transition-colors ${
                page === pageIndex
                  ? "bg-ink-700 text-white"
                  : "hover:bg-canvas text-ink_text-soft"
              }`}
              onClick={() => changePage(pageIndex)}
            >
              {pageIndex}
            </button>
          );
        })}
        <button
          aria-label="Next page"
          className="w-8 h-8 flex items-center justify-center rounded-md text-ink_text-soft hover:bg-canvas disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
          disabled={!hasNext}
          onClick={() => changePage(page + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
