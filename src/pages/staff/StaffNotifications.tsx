import { useMemo, useState } from "react";
import { Bell, CheckCheck, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";
import type { NotificationCategory } from "@/types/admin";

export function StaffNotifications() {
  const {
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useAdminData();
  const { staffNotifications } = useActiveStaff();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"All" | NotificationCategory>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staffNotifications.filter((n) => {
      if (
        q &&
        !n.title.toLowerCase().includes(q) &&
        !n.message.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (catFilter !== "All" && n.category !== catFilter) return false;
      return true;
    });
  }, [staffNotifications, search, catFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Staff Notifications
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Announcements, timetable updates, and reminders for your batches
          </p>
        </div>
        <Button
          variant="cream"
          size="sm"
          onClick={markAllNotificationsRead}
        >
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </Button>
      </div>

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notifications..."
              className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-10 pr-3 text-xs"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) =>
              setCatFilter(e.target.value as "All" | NotificationCategory)
            }
            className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold"
          >
            <option value="All">All Categories</option>
            <option value="Timetable Change">Timetable Change</option>
            <option value="Examination">Examination</option>
            <option value="Student Admission">Student Admission</option>
            <option value="Fee Payment">Fee Payment</option>
            <option value="General Announcement">General Announcement</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#4B5E58]">
            No notifications available.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4 border ${
                  n.unread
                    ? "bg-[#FCF9F4] border-[#FF7058]/35"
                    : "bg-white border-[#073F32]/8"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#073F32]/10 text-[#073F32] mt-0.5">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#073F32]">
                        {n.title}
                      </p>
                      <Badge tone="forest">{n.category}</Badge>
                      {n.unread && <Badge tone="coral">Unread</Badge>}
                    </div>
                    <p className="text-xs text-[#4B5E58]">{n.message}</p>
                    <p className="text-[11px] text-[#4B5E58]/70">{n.time}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {n.unread && (
                    <Button
                      variant="cream"
                      size="sm"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      Mark Read
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteNotification(n.id)}
                    className="p-2 rounded-lg text-[#FF7058] hover:bg-[#FF7058]/10 cursor-pointer"
                    title="Delete notification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
