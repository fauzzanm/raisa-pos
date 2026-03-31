"use client";

import { useTheme } from "next-themes";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

type SalesData = {
  date: string;
  total: number;
};

export default function SalesChart({ data }: { data: SalesData[] }) {
  const { resolvedTheme } = useTheme();
  
  // Custom colors for light/dark mode
  const isDark = resolvedTheme === "dark";
  const axisColor = isDark ? "#9ca3af" : "#6b7280";
  const gridColor = isDark ? "#374151" : "#e5e7eb";
  const tooltipBg = isDark ? "#1f2937" : "#ffffff";
  const tooltipBorder = isDark ? "#374151" : "#f3f4f6";

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div 
          className="p-3 shadow-lg rounded-xl border"
          style={{ 
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            color: isDark ? "#f3f4f6" : "#111827" 
          }}
        >
          <p className="font-semibold mb-1">{label}</p>
          <p className="text-sm font-medium text-emerald-500 whitespace-nowrap">
            Pendapatan: Rp {payload[0].value.toLocaleString("id-ID")}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[350px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: 20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: axisColor, fontSize: 13 }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: axisColor, fontSize: 13 }}
            tickFormatter={(value) => `Rp ${(value / 1000).toLocaleString('id-ID')}k`}
            dx={-10}
          />
          <Tooltip 
            content={<CustomTooltip />} 
            cursor={{ fill: isDark ? "#374151" : "#f3f4f6" }}
          />
          <Bar 
            dataKey="total" 
            fill="#10b981" 
            radius={[6, 6, 0, 0]} 
            maxBarSize={50}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
