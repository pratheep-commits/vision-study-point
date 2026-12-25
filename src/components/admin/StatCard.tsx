import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string;
  supporting: string;
  icon: LucideIcon;
  accent: "forest" | "coral" | "gold" | "cream";
  onClick?: () => void;
}

export function StatCard({
  label,
  value,
  supporting,
  icon: Icon,
  accent,
  onClick,
}: StatCardProps) {
  const styles: Record<
    StatCardProps["accent"],
    {
      card: string;
      iconWrap: string;
      badge: string;
      topBar: string;
    }
  > = {
    forest: {
      card: "bg-white border-[#073F32]/10",
      iconWrap: "bg-[#073F32]/10 text-[#073F32]",
      badge: "text-[#073F32] bg-[#073F32]/8",
      topBar: "bg-[#073F32]",
    },
    coral: {
      card: "bg-white border-[#FF7058]/18",
      iconWrap: "bg-[#FF7058]/14 text-[#FF7058]",
      badge: "text-[#D94F38] bg-[#FF7058]/10",
      topBar: "bg-[#FF7058]",
    },
    gold: {
      card: "bg-[#FFFDF9] border-[#E8B75B]/35",
      iconWrap: "bg-[#E8B75B]/25 text-[#9B690C]",
      badge: "text-[#8A5D0A] bg-[#E8B75B]/20",
      topBar: "bg-[#E8B75B]",
    },
    cream: {
      card: "bg-[#FCF9F4] border-[#073F32]/10",
      iconWrap: "bg-[#073F32] text-[#E8B75B]",
      badge: "text-[#4B5E58] bg-[#073F32]/6",
      topBar: "bg-[#0D5948]",
    },
  };

  const s = styles[accent];

  return (
    <Card
      hoverable
      onClick={onClick}
      className={cn(
        "relative overflow-hidden p-5 transition-all",
        s.card,
        onClick && "cursor-pointer"
      )}
    >
      <div className={cn("absolute top-0 left-0 right-0 h-1", s.topBar)} />
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4B5E58]">{label}</p>
          <p className="text-2xl sm:text-[1.7rem] font-extrabold tracking-tight text-[#073F32] leading-none">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
            s.iconWrap
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            s.badge
          )}
        >
          {supporting}
        </span>
      </div>
    </Card>
  );
}
