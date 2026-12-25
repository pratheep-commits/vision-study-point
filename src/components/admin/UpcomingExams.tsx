import { ArrowRight, CalendarCheck2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { ExamItem } from "@/data/adminDashboardData";

interface UpcomingExamsProps {
  exams: ExamItem[];
  onViewAll: () => void;
}

export function UpcomingExams({ exams, onViewAll }: UpcomingExamsProps) {
  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-[#073F32]">
            Upcoming Examinations
          </h2>
          <p className="text-xs text-[#4B5E58]">
            Next scheduled mock & board tests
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
        {exams.map((exam) => (
          <div
            key={exam.id}
            className="flex items-center justify-between gap-3 rounded-2xl bg-[#FCF9F4] border border-[#073F32]/8 p-3.5 hover:border-[#073F32]/20 transition-colors"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073F32]/10 text-[#073F32]">
                <CalendarCheck2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#073F32] truncate">
                  {exam.name}
                </p>
                <p className="text-xs text-[#4B5E58] truncate">
                  {exam.subject} • {exam.batch}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="inline-block rounded-full bg-[#E8B75B]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#8A5D0A]">
                {exam.date}
              </span>
              <p className="text-[11px] font-medium text-[#4B5E58] mt-1">
                {exam.maxMarks} Marks
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
