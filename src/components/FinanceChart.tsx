import { Landmark } from "lucide-react";

// This build has no fee/finance module (see FINAL_REPORT.md), so the
// dashboard used to plot twelve months of invented income/expense
// numbers here. Showing fabricated figures on a school's real
// operating dashboard is worse than showing nothing, so this is an
// honest empty state instead until a real finance module exists.
const FinanceChart = () => {
  return (
    <div className="bg-surface rounded-xl border border-hairline w-full h-full p-4 flex flex-col">
      <div className="flex justify-between items-center">
        <h1 className="text-base font-semibold text-ink_text">Finance</h1>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-8">
        <span className="w-11 h-11 rounded-full bg-ink-50 flex items-center justify-center text-ink-700">
          <Landmark size={20} strokeWidth={1.75} />
        </span>
        <p className="text-sm font-medium text-ink_text">
          No finance module yet
        </p>
        <p className="text-xs text-ink_text-muted max-w-[280px]">
          Fees, income, and expense tracking aren&apos;t part of this build.
          Once that data exists, this panel will chart it.
        </p>
      </div>
    </div>
  );
};

export default FinanceChart;
