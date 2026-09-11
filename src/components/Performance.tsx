import prisma from "@/lib/prisma";
import PerformanceChart from "./PerformanceChart";

// Renders the student's real average result score (0-100, from the
// existing Result records) instead of the fixed 92/8 demo split this
// card used to show regardless of which student's profile it sat on.
const Performance = async ({ studentId }: { studentId: string }) => {
  const results = await prisma.result.findMany({
    where: { studentId },
    select: { score: true },
  });

  const average =
    results.length > 0
      ? Math.round(
          results.reduce((sum, r) => sum + r.score, 0) / results.length
        )
      : null;

  return (
    <div className="bg-surface p-4 rounded-xl border border-hairline h-80 relative flex flex-col">
      <h1 className="text-base font-semibold text-ink_text">Performance</h1>
      {average === null ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-1">
          <p className="text-sm font-medium text-ink_text">
            No results recorded yet
          </p>
          <p className="text-xs text-ink_text-muted max-w-[220px]">
            An average will show here once this student has exam or
            assignment results.
          </p>
        </div>
      ) : (
        <>
          <PerformanceChart average={average} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-2 text-center">
            <h1 className="text-3xl font-semibold text-ink_text tabular-nums">
              {average}
            </h1>
            <p className="text-xs text-ink_text-muted">avg. score / 100</p>
          </div>
          <h2 className="font-medium text-sm text-ink_text-soft text-center mt-auto">
            Across {results.length} recorded result
            {results.length === 1 ? "" : "s"}
          </h2>
        </>
      )}
    </div>
  );
};

export default Performance;
