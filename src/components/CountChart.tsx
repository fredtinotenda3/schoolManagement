"use client";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
} from "recharts";
import { Users } from "lucide-react";

const CountChart = ({ boys, girls }: { boys: number; girls: number }) => {
  const data = [
    {
      name: "Total",
      count: boys + girls,
      fill: "#F4F5F8",
    },
    {
      name: "Girls",
      count: girls,
      fill: "#B4893C",
    },
    {
      name: "Boys",
      count: boys,
      fill: "#1B2A4E",
    },
  ];
  return (
    <div className="relative w-full h-[75%]">
      <ResponsiveContainer>
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="40%"
          outerRadius="100%"
          barSize={28}
          data={data}
        >
          <RadialBar background dataKey="count" cornerRadius={8} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-ink-700">
        <Users size={34} strokeWidth={1.5} />
      </div>
    </div>
  );
};

export default CountChart;
