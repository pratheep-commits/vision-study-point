import { useMemo, useState, type FormEvent } from "react";
import {
  Briefcase,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import type { Gender, Staff, StaffStatus } from "@/types/admin";

export function StaffModule() {
  const { data, addStaff, updateStaff, deleteStaff } = useAdminData();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"All" | "Teaching" | "Admin">(
    "All"
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [profileStaff, setProfileStaff] = useState<Staff | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Staff | null>(null);

  const [form, setForm] = useState<Omit<Staff, "avatarColor"> & { avatarColor: string }>({
    id: "",
    name: "",
    email: "",
    phone: "",
    dob: "1988-05-10",
    gender: "Male",
    designation: "",
    department: "Physics",
    isTeaching: true,
    subjects: [],
    assignedBatchIds: [],
    joiningDate: "2026-12-25",
    address: "",
    status: "Active",
    avatarColor: "#073F32",
  });
  const [subjectsText, setSubjectsText] = useState("");

  const stats = useMemo(() => {
    const total = data.staff.length;
    const teaching = data.staff.filter((s) => s.isTeaching).length;
    const admin = total - teaching;
    const active = data.staff.filter((s) => s.status === "Active").length;
    return { total, teaching, admin, active };
  }, [data.staff]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.staff.filter((s) => {
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.department.toLowerCase().includes(q) &&
        !s.designation.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (roleFilter === "Teaching" && !s.isTeaching) return false;
      if (roleFilter === "Admin" && s.isTeaching) return false;
      return true;
    });
  }, [data.staff, search, roleFilter]);

  const openAdd = () => {
    setEditingStaff(null);
    setForm({
      id: `stf-${data.staff.length + 1}`,
      name: "",
      email: "",
      phone: "",
      dob: "1988-05-10",
      gender: "Male",
      designation: "Senior Faculty",
      department: "Physics",
      isTeaching: true,
      subjects: ["Physics"],
      assignedBatchIds: [],
      joiningDate: "2026-12-25",
      address: "Bengaluru",
      status: "Active",
      avatarColor: "#073F32",
    });
    setSubjectsText("Physics");
    setFormOpen(true);
  };

  const openEdit = (st: Staff) => {
    setEditingStaff(st);
    setForm({ ...st });
    setSubjectsText(st.subjects.join(", "));
    setFormOpen(true);
  };

  const toggleBatchAssignment = (batchId: string) => {
    setForm((prev) => ({
      ...prev,
      assignedBatchIds: prev.assignedBatchIds.includes(batchId)
        ? prev.assignedBatchIds.filter((id) => id !== batchId)
        : [...prev.assignedBatchIds, batchId],
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const subjects = subjectsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingStaff) {
      updateStaff({ ...form, subjects });
    } else {
      addStaff({ ...form, subjects });
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Staff & Faculty Management
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Manage faculty assignments, subjects, and availability for timetable
          </p>
        </div>
        <Button variant="coral" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Staff Member
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Staff"
          value={String(stats.total)}
          supporting="Teaching & Admin"
          icon={Users}
          accent="forest"
        />
        <StatCard
          label="Teaching Faculty"
          value={String(stats.teaching)}
          supporting="Subject mentors"
          icon={UserCheck}
          accent="coral"
        />
        <StatCard
          label="Administrative Staff"
          value={String(stats.admin)}
          supporting="Centre operations"
          icon={Briefcase}
          accent="gold"
        />
        <StatCard
          label="Active Staff"
          value={String(stats.active)}
          supporting="Available this week"
          icon={UserCheck}
          accent="cream"
        />
      </div>

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff name, department..."
              className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-10 pr-3 text-xs font-medium"
            />
          </div>
          <div className="flex gap-2">
            {(["All", "Teaching", "Admin"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRoleFilter(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  roleFilter === tab
                    ? "bg-[#073F32] text-white"
                    : "bg-[#FCF9F4] text-[#4B5E58]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                <th className="pb-3 pr-4">Staff Member</th>
                <th className="pb-3 pr-4">Designation</th>
                <th className="pb-3 pr-4">Subjects</th>
                <th className="pb-3 pr-4">Assigned Batches</th>
                <th className="pb-3 pr-4">Contact</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#073F32]/8">
              {filtered.map((st) => (
                <tr key={st.id} className="hover:bg-[#FCF9F4]/80">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: st.avatarColor }}
                      >
                        {st.name
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div>
                        <p className="font-bold text-[#073F32]">{st.name}</p>
                        <p className="text-[11px] text-[#4B5E58]">
                          {st.id.toUpperCase()} • Joined {st.joiningDate}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="text-xs font-semibold text-[#172A24]">
                      {st.designation}
                    </p>
                    <p className="text-[11px] text-[#4B5E58]">
                      {st.department}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#172A24]">
                    {st.subjects.length > 0 ? st.subjects.join(", ") : "Admin"}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#073F32] font-semibold">
                    {st.assignedBatchIds.length} Batches
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="text-xs text-[#172A24]">{st.phone}</p>
                    <p className="text-[11px] text-[#4B5E58]">{st.email}</p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <Badge
                      tone={
                        st.status === "Active"
                          ? "forest"
                          : st.status === "On Leave"
                          ? "gold"
                          : "coral"
                      }
                    >
                      {st.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setProfileStaff(st)}
                        className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                        title="View profile"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(st)}
                        className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                        title="Edit staff"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(st)}
                        className="p-1.5 rounded-lg text-[#FF7058] hover:bg-[#FF7058]/12 cursor-pointer"
                        title="Remove staff"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add / Edit Staff Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStaff ? "Edit Staff Member" : "Add New Staff Member"}
        subtitle="Teaching staff become immediately available in Session & Timetable."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Staff ID"
              required
              disabled={Boolean(editingStaff)}
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Phone"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Designation"
              required
              value={form.designation}
              onChange={(e) =>
                setForm({ ...form, designation: e.target.value })
              }
            />
            <Input
              label="Department"
              required
              value={form.department}
              onChange={(e) =>
                setForm({ ...form, department: e.target.value })
              }
            />
            <Input
              label="Joining Date"
              type="date"
              value={form.joiningDate}
              onChange={(e) =>
                setForm({ ...form, joiningDate: e.target.value })
              }
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Employment Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as StaffStatus })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) =>
                  setForm({ ...form, gender: e.target.value as Gender })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <input
                id="isTeaching"
                type="checkbox"
                checked={form.isTeaching}
                onChange={(e) =>
                  setForm({ ...form, isTeaching: e.target.checked })
                }
                className="h-4 w-4 accent-[#073F32]"
              />
              <label htmlFor="isTeaching" className="text-sm font-semibold">
                Teaching Faculty Member
              </label>
            </div>
          </div>

          <Input
            label="Subjects (comma-separated)"
            value={subjectsText}
            onChange={(e) => setSubjectsText(e.target.value)}
            placeholder="Physics, Mathematics"
          />

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
              Assign Batches
            </p>
            <div className="flex flex-wrap gap-2">
              {data.batches.map((b) => {
                const selected = form.assignedBatchIds.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleBatchAssignment(b.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                      selected
                        ? "bg-[#073F32] text-white border-[#073F32]"
                        : "bg-[#FCF9F4] text-[#4B5E58] border-[#073F32]/12"
                    }`}
                  >
                    {b.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="cream" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingStaff ? "Save Changes" : "Add Staff Member"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Staff Profile Modal */}
      <Modal
        open={Boolean(profileStaff)}
        onClose={() => setProfileStaff(null)}
        title={profileStaff?.name ?? "Staff Profile"}
        subtitle={profileStaff?.designation}
        size="lg"
      >
        {profileStaff && (() => {
          const staffSessions = data.sessions.filter(
            (s) => s.teacherId === profileStaff.id
          );
          const batches = data.batches.filter((b) =>
            profileStaff.assignedBatchIds.includes(b.id)
          );
          return (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Card variant="cream" className="p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase text-[#4B5E58]">
                    Contact & Personal
                  </p>
                  <p className="text-sm font-bold text-[#073F32]">
                    {profileStaff.email}
                  </p>
                  <p className="text-xs text-[#172A24]">{profileStaff.phone}</p>
                  <p className="text-xs text-[#4B5E58]">
                    Joined: {profileStaff.joiningDate} • {profileStaff.address}
                  </p>
                </Card>
                <Card variant="cream" className="p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase text-[#4B5E58]">
                    Subjects & Batches
                  </p>
                  <p className="text-xs font-semibold text-[#073F32]">
                    Subjects:{" "}
                    {profileStaff.subjects.join(", ") || "Administration"}
                  </p>
                  <p className="text-xs text-[#4B5E58]">
                    Batches: {batches.map((b) => b.name).join(", ") || "None"}
                  </p>
                </Card>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4B5E58]">
                  Scheduled Timetable Sessions ({staffSessions.length})
                </p>
                {staffSessions.length === 0 ? (
                  <p className="text-xs text-[#4B5E58]">
                    No sessions scheduled yet.
                  </p>
                ) : (
                  staffSessions.map((ses) => (
                    <div
                      key={ses.id}
                      className="flex items-center justify-between rounded-xl bg-[#FCF9F4] p-3 text-xs border border-[#073F32]/8"
                    >
                      <div>
                        <p className="font-bold text-[#073F32]">{ses.title}</p>
                        <p className="text-[#4B5E58]">
                          {ses.date} • {ses.startTime}–{ses.endTime} •{" "}
                          {ses.classroom}
                        </p>
                      </div>
                      <Badge tone="forest">{ses.status}</Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteStaff(deleteTarget.id);
        }}
        title="Remove Demo Staff Record?"
        description={`Are you sure you want to remove ${deleteTarget?.name} from the staff directory?`}
        confirmLabel="Remove Staff"
      />
    </div>
  );
}
