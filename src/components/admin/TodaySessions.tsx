import { ArrowRight, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { SessionItem } from "@/data/adminDashboardData";
import { cn } from "@/lib/utils";

interface TodaySessionsProps {
  sessions: SessionItem[];
  onViewAll: () => void;
}

export function TodaySessions({ sessions, onViewAll }: TodaySessionsProps) {
  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-[#073F32]">
            Today&apos;s Sessions
          </h2>
          <p className="text-xs text-[#4B5E58]">
            Scheduled classes across batches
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

      <div className="space-y-3">
        {sessions.map((session) => {
          const statusStyle =
            session.status === "Ongoing"
              ? "bg-[#FF7058]/15 text-[#D94F38]"
              : session.status === "Completed"
              ? "bg-[#073F32]/10 text-[#073F32]"
              : "bg-[#E8B75B]/25 text-[#8A5D0A]";

          return (
            <div
              key={session.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#FCF9F4] border border-[#073F32]/8 p-3.5 hover:border-[#073F32]/20 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-bold text-[#073F32] truncate">
                  {session.subject}
                </p>
                <p className="text-xs text-[#4B5E58]">
                  <span className="font-semibold text-[#172A24]">
                    {session.teacher}
                  </span>{" "}
                  • {session.batch} • {session.room}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4B5E58]">
                  <Clock className="h-3 w-3 text-[#073F32]" />
                  {session.time}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                    statusStyle
                  )}
                >
                  {session.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
