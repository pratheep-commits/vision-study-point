import {
  ClipboardCheck,
  CreditCard,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { ActivityItem } from "@/data/adminDashboardData";
import { cn } from "@/lib/utils";

interface RecentActivitiesProps {
  activities: ActivityItem[];
}

export function RecentActivities({ activities }: RecentActivitiesProps) {
  const iconMap: Record<
    ActivityItem["type"],
    { icon: typeof UserPlus; style: string }
  > = {
    admission: {
      icon: UserPlus,
      style: "bg-[#073F32]/10 text-[#073F32]",
    },
    fee: {
      icon: CreditCard,
      style: "bg-[#E8B75B]/25 text-[#8A5D0A]",
    },
    exam: {
      icon: ClipboardCheck,
      style: "bg-[#FF7058]/14 text-[#FF7058]",
    },
    staff: {
      icon: UserCheck,
      style: "bg-[#0D5948]/12 text-[#0D5948]",
    },
  };

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="text-base font-extrabold text-[#073F32]">
          Recent Activities
        </h2>
        <p className="text-xs text-[#4B5E58]">Latest updates across the centre</p>
      </div>

      <div className="space-y-3.5">
        {activities.map((act) => {
          const cfg = iconMap[act.type];
          const Icon = cfg.icon;
          return (
            <div key={act.id} className="flex items-start gap-3">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl mt-0.5",
                  cfg.style
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#073F32] truncate">
                    {act.title}
                  </p>
                  <span className="text-[11px] text-[#4B5E58] shrink-0">
                    {act.time}
                  </span>
                </div>
                <p className="text-xs text-[#4B5E58] mt-0.5 leading-snug">
                  {act.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
