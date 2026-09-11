"use client";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const PerformanceChart = ({ average }: { average: number }) => {
  const data = [
    { name: "Score", value: average },
    { name: "Remaining", value: 100 - average },
  ];
  const colors = ["#1B2A4E", "#F4F5F8"];

  return (
    <ResponsiveContainer width="100%" height="80%">
      <PieChart>
        <Pie
          dataKey="value"
          startAngle={180}
          endAngle={0}
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={68}
          outerRadius={86}
          cornerRadius={6}
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={colors[index]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
};

export default PerformanceChart;
