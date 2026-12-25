import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  ChevronDown,
  ClipboardPlus,
  CreditCard,
  Plus,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AdminSectionId } from "./AdminSidebar";

interface WelcomeSectionProps {
  formattedDate: string;
  onQuickNavigate: (section: AdminSectionId) => void;
  onOpenQuickAddStudent: () => void;
}

export function WelcomeSection({
  formattedDate,
  onQuickNavigate,
  onOpenQuickAddStudent,
}: WelcomeSectionProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B5E58]">
          <Calendar className="h-3.5 w-3.5 text-[#FF7058]" />
          <span>{formattedDate}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#073F32]">
          Good morning, Administrator!
        </h1>
        <p className="text-sm text-[#4B5E58]">
          Here&apos;s what&apos;s happening at Vision Study Point today.
        </p>
      </div>

      {/* Quick Action Menu */}
      <div ref={menuRef} className="relative self-start sm:self-center">
        <Button
          variant="coral"
          size="md"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <Plus className="h-4 w-4" />
          Quick Action
          <ChevronDown className="h-4 w-4" />
        </Button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#073F32]/10 shadow-xl p-2 z-30 space-y-1">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenQuickAddStudent();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#172A24] hover:bg-[#F7F1E6] cursor-pointer"
            >
              <UserPlus className="h-4 w-4 text-[#073F32]" />
              Enroll New Student
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onQuickNavigate("Fee Management");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#172A24] hover:bg-[#F7F1E6] cursor-pointer"
            >
              <CreditCard className="h-4 w-4 text-[#FF7058]" />
              Record Fee Payment
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onQuickNavigate("Examinations");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#172A24] hover:bg-[#F7F1E6] cursor-pointer"
            >
              <ClipboardPlus className="h-4 w-4 text-[#9B690C]" />
              Schedule Examination
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
