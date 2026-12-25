import { useMemo, useState, type FormEvent } from "react";
import {
  Bell,
  CheckCheck,
  Megaphone,
  Search,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import type { AdminNotification, NotificationCategory } from "@/types/admin";

const CATEGORIES: NotificationCategory[] = [
  "Student Admission",
  "Fee Payment",
  "Pending Fee Reminder",
  "Examination",
  "Timetable Change",
  "Staff Update",
  "General Announcement",
];

export function NotificationsModule() {
  const {
    data,
    createAnnouncement,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useAdminData();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"All" | NotificationCategory>("All");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState<{
    title: string;
    message: string;
    category: NotificationCategory;
    audience: AdminNotification["audience"];
    batchId: string;
  }>({
    title: "",
    message: "",
    category: "General Announcement",
    audience: "All Students",
    batchId: data.batches[0]?.id ?? "",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.notifications.filter((n) => {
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
  }, [data.notifications, search, catFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    createAnnouncement({
      title: form.title.trim(),
      message: form.message.trim(),
      category: form.category,
      audience: form.audience,
      batchId: form.audience === "Specific Batch" ? form.batchId : undefined,
    });
    setForm({
      title: "",
      message: "",
      category: "General Announcement",
      audience: "All Students",
      batchId: data.batches[0]?.id ?? "",
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Notifications & Announcements
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Manage alerts and broadcast announcements to students or staff
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="cream"
            size="sm"
            onClick={markAllNotificationsRead}
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
          <Button
            variant="coral"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Megaphone className="h-4 w-4" />
            Create Announcement
          </Button>
        </div>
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
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#4B5E58]">
            No notifications match your filter.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4 border transition-colors ${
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
                      <Badge tone="gold">{n.audience}</Badge>
                      {n.unread && <Badge tone="coral">Unread</Badge>}
                    </div>
                    <p className="text-xs text-[#4B5E58]">{n.message}</p>
                    <p className="text-[11px] text-[#4B5E58]/70">{n.time}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Announcement"
        subtitle="Publishes immediately to the Notification Centre and Header Bell."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Announcement Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Winter Holiday Revision Camp"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as NotificationCategory,
                  })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Target Audience
              </label>
              <select
                value={form.audience}
                onChange={(e) =>
                  setForm({
                    ...form,
                    audience: e.target.value as AdminNotification["audience"],
                  })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                <option value="All Students">All Students</option>
                <option value="Specific Batch">Specific Batch</option>
                <option value="Staff">Staff</option>
                <option value="All Users">All Users</option>
              </select>
            </div>
          </div>

          {form.audience === "Specific Batch" && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Select Batch
              </label>
              <select
                value={form.batchId}
                onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
              Message
            </label>
            <textarea
              rows={3}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-2xl bg-white border border-[#073F32]/14 p-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Publish Announcement
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
