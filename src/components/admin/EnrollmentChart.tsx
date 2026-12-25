import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { ENROLLMENT_DATA_1Y } from "@/data/adminDashboardData";
import { cn } from "@/lib/utils";

type RangeFilter = "6M" | "1Y";

export function EnrollmentChart() {
  const [range, setRange] = useState<RangeFilter>("1Y");

  const data =
    range === "6M" ? ENROLLMENT_DATA_1Y.slice(-6) : ENROLLMENT_DATA_1Y;

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#073F32]">
            Student Enrollment Analytics
          </h2>
          <p className="text-xs text-[#4B5E58]">
            Current academic year vs. previous period
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-[#F7F1E6] p-1 border border-[#073F32]/8">
          {(["6M", "1Y"] as RangeFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRange(item)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold transition-all cursor-pointer",
                range === item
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
          2026 Enrollment
        </span>
        <span className="inline-flex items-center gap-2 text-[#4B5E58]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E8B75B]" />
          Previous Period
        </span>
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 10, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="vspEnrollmentGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#073F32" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#073F32" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#073F32"
              strokeOpacity={0.08}
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#4B5E58", fontSize: 12, fontWeight: 600 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#4B5E58", fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#073F32",
                border: "none",
                borderRadius: "14px",
                color: "#FFFFFF",
                fontSize: "12px",
                boxShadow: "0 10px 25px rgba(7,63,50,0.22)",
              }}
              itemStyle={{ color: "#F7F1E6", fontWeight: 600 }}
              labelStyle={{ color: "#E8B75B", fontWeight: 700, marginBottom: 4 }}
            />
            <Area
              type="monotone"
              dataKey="previous"
              name="Previous Period"
              stroke="#E8B75B"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="transparent"
            />
            <Area
              type="monotone"
              dataKey="current"
              name="2026 Enrollment"
              stroke="#073F32"
              strokeWidth={3}
              fill="url(#vspEnrollmentGrad)"
              activeDot={{ r: 5, fill: "#FF7058", stroke: "#FFFFFF", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
