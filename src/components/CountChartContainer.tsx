import CountChart from "./CountChart";
import prisma from "@/lib/prisma";
import { MoreHorizontal } from "lucide-react";

const CountChartContainer = async () => {
  const data = await prisma.student.groupBy({
    by: ["sex"],
    _count: true,
  });

  const boys = data.find((d) => d.sex === "MALE")?._count || 0;
  const girls = data.find((d) => d.sex === "FEMALE")?._count || 0;
  const total = boys + girls;

  return (
    <div className="bg-surface rounded-xl border border-hairline w-full h-full p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-base font-semibold text-ink_text">
          Student Population
        </h1>
        <button
          type="button"
          aria-label="More options"
          className="text-ink_text-muted hover:text-ink_text"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
      <CountChart boys={boys} girls={girls} />
      <div className="flex justify-center gap-16">
        <div className="flex flex-col gap-1 items-center">
          <div className="w-3 h-3 rounded-full bg-ink-700" />
          <h1 className="font-semibold tabular-nums text-ink_text">{boys}</h1>
          <h2 className="text-xs text-ink_text-muted">
            Boys {total ? `(${Math.round((boys / total) * 100)}%)` : ""}
          </h2>
        </div>
        <div className="flex flex-col gap-1 items-center">
          <div className="w-3 h-3 rounded-full bg-brass" />
          <h1 className="font-semibold tabular-nums text-ink_text">{girls}</h1>
          <h2 className="text-xs text-ink_text-muted">
            Girls {total ? `(${Math.round((girls / total) * 100)}%)` : ""}
          </h2>
        </div>
      </div>
    </div>
  );
};

export default CountChartContainer;
