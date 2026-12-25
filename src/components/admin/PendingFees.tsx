import { ArrowRight, BellRing, Check } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { PendingFeeItem } from "@/data/adminDashboardData";
import { cn } from "@/lib/utils";

interface PendingFeesProps {
  items: PendingFeeItem[];
  onRemind: (id: string) => void;
  onViewAll: () => void;
}

export function PendingFees({ items, onRemind, onViewAll }: PendingFeesProps) {
  const totalPending = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card variant="cream" className="p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-[#073F32]">
            Pending Fees Summary
          </h2>
          <p className="text-xs text-[#4B5E58]">
            ₹{totalPending.toLocaleString("en-IN")} due across {items.length}{" "}
            accounts
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7058] hover:underline cursor-pointer"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 border border-[#073F32]/8"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#073F32] truncate">
                {item.studentName}
              </p>
              <p className="text-[11px] text-[#4B5E58]">
                {item.batch} • Due {item.dueDate}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-xs font-extrabold text-[#172A24]">
                ₹{item.amount.toLocaleString("en-IN")}
              </span>
              <button
                type="button"
                onClick={() => onRemind(item.id)}
                disabled={item.reminded}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer",
                  item.reminded
                    ? "bg-[#073F32]/10 text-[#073F32] cursor-default"
                    : "bg-[#FF7058]/14 text-[#D94F38] hover:bg-[#FF7058] hover:text-white"
                )}
              >
                {item.reminded ? (
                  <>
                    <Check className="h-3 w-3" />
                    Sent
                  </>
                ) : (
                  <>
                    <BellRing className="h-3 w-3" />
                    Remind
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
