"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const AttendanceChart = ({
  data,
}: {
  data: { name: string; present: number; absent: number }[];
}) => {
  return (
    <ResponsiveContainer width="100%" height="90%">
      <BarChart data={data} barSize={18}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7EE" />
        <XAxis
          dataKey="name"
          axisLine={false}
          tick={{ fill: "#8890A0", fontSize: 12 }}
          tickLine={false}
        />
        <YAxis
          axisLine={false}
          tick={{ fill: "#8890A0", fontSize: 12 }}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "#F4F5F8" }}
          contentStyle={{
            borderRadius: "10px",
            borderColor: "#E4E7EE",
            fontSize: "13px",
          }}
        />
        <Legend
          align="left"
          verticalAlign="top"
          iconType="circle"
          wrapperStyle={{ paddingBottom: "24px", fontSize: "12px" }}
        />
        <Bar
          dataKey="present"
          fill="#1B2A4E"
          legendType="circle"
          radius={[6, 6, 0, 0]}
        />
        <Bar
          dataKey="absent"
          fill="#B4893C"
          legendType="circle"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default AttendanceChart;
