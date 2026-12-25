import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { FEE_DATA_MONTHLY, FEE_DATA_YEARLY } from "@/data/adminDashboardData";
import { cn } from "@/lib/utils";

type PeriodMode = "Monthly" | "Yearly";

function formatINRShort(value: number) {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return `₹${(value / 1000).toFixed(0)}k`;
}

export function FeeCollectionChart() {
  const [mode, setMode] = useState<PeriodMode>("Monthly");

  const data = mode === "Monthly" ? FEE_DATA_MONTHLY : FEE_DATA_YEARLY;

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#073F32]">
            Fee Collection Analytics
          </h2>
          <p className="text-xs text-[#4B5E58]">
            Collected vs. pending tuition fees
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-[#F7F1E6] p-1 border border-[#073F32]/8">
          {(["Monthly", "Yearly"] as PeriodMode[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold transition-all cursor-pointer",
                mode === item
                  ? "bg-[#073F32] text-white shadow-xs"
                  : "text-[#4B5E58] hover:text-[#073F32]"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 text-xs font-semibold">
        <span className="inline-flex items-center gap-2 text-[#073F32]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#073F32]" />
          Collected
        </span>
        <span className="inline-flex items-center gap-2 text-[#FF7058]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7058]" />
          Pending
        </span>
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 10, left: -12, bottom: 0 }}
            barGap={6}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#073F32"
              strokeOpacity={0.08}
            />
            <XAxis
              dataKey="period"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#4B5E58", fontSize: 12, fontWeight: 600 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={formatINRShort}
              tick={{ fill: "#4B5E58", fontSize: 11 }}
            />
            <Tooltip
              formatter={(val) =>
                `₹${Number(val ?? 0).toLocaleString("en-IN")}`
              }
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid rgba(7,63,50,0.12)",
                borderRadius: "14px",
                color: "#172A24",
                fontSize: "12px",
                boxShadow: "0 10px 25px rgba(7,63,50,0.12)",
              }}
              labelStyle={{ color: "#073F32", fontWeight: 800, marginBottom: 4 }}
            />
            <Bar
              dataKey="collected"
              name="Collected"
              fill="#073F32"
              radius={[8, 8, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              dataKey="pending"
              name="Pending"
              fill="#FF7058"
              radius={[8, 8, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
