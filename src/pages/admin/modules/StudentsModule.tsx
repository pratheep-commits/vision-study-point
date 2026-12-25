import { useMemo, useState, type FormEvent } from "react";
import {
  Download,
  Edit3,
  Eye,
  GraduationCap,
  Plus,
  Power,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
} from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";
import { Modal } from "@/components/admin/shared/Modal";
import { Pagination } from "@/components/admin/shared/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import { exportToCsv, getFeeSummary } from "@/lib/adminUtils";
import type { ActiveStatus, Gender, Student } from "@/types/admin";

const PAGE_SIZE = 6;
const AVATAR_COLORS = ["#073F32", "#FF7058", "#E8B75B", "#0D5948"];

export function StudentsModule({ globalSearch = "" }: { globalSearch?: string }) {
  const {
    data,
    addStudent,
    updateStudent,
    approveProfileRequest,
    dismissProfileRequest,
    toggleStudentStatus,
    deleteStudent,
  } = useAdminData();

  const pendingProfileRequests = (data.profileRequests ?? []).filter(
    (r) => r.status === "Pending Admin Review"
  );

  const [search, setSearch] = useState(globalSearch);
  const [gradeFilter, setGradeFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | ActiveStatus>("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const [form, setForm] = useState<Omit<Student, "avatarColor"> & { avatarColor: string }>({
    id: "",
    name: "",
    dob: "2009-06-15",
    gender: "Male",
    guardianName: "",
    guardianPhone: "",
    email: "",
    address: "",
    grade: "Class 12",
    courseId: data.courses[0]?.id ?? "",
    batchId: data.batches[0]?.id ?? "",
    admissionDate: "2026-12-25",
    status: "Active",
    avatarColor: "#073F32",
  });
  const [formError, setFormError] = useState("");

  const stats = useMemo(() => {
    const total = data.students.length;
    const active = data.students.filter((s) => s.status === "Active").length;
    const inactive = total - active;
    const newThisMonth = data.students.filter((s) =>
      s.admissionDate.startsWith("2026-12")
    ).length;
    return { total, active, inactive, newThisMonth };
  }, [data.students]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.students.filter((s) => {
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.id.toLowerCase().includes(q) &&
        !s.guardianPhone.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (gradeFilter !== "All" && s.grade !== gradeFilter) return false;
      if (courseFilter !== "All" && s.courseId !== courseFilter) return false;
      if (batchFilter !== "All" && s.batchId !== batchFilter) return false;
      if (statusFilter !== "All" && s.status !== statusFilter) return false;
      return true;
    });
  }, [data.students, search, gradeFilter, courseFilter, batchFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openAddModal = () => {
    setEditingStudent(null);
    const defaultCourse = data.courses[0]?.id ?? "";
    const defaultBatch =
      data.batches.find((b) => b.courseId === defaultCourse)?.id ??
      data.batches[0]?.id ??
      "";
    setForm({
      id: `VSP-${2609 + data.students.length}`,
      name: "",
      dob: "2009-06-15",
      gender: "Male",
      guardianName: "",
      guardianPhone: "",
      email: "",
      address: "",
      grade: "Class 12",
      courseId: defaultCourse,
      batchId: defaultBatch,
      admissionDate: "2026-12-25",
      status: "Active",
      avatarColor: "#073F32",
    });
    setFormError("");
    setFormOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setForm({ ...student });
    setFormError("");
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.id.trim() || !form.guardianPhone.trim()) {
      setFormError("Student ID, Full Name, and Guardian Phone are required.");
      return;
    }
    if (!editingStudent && data.students.some((s) => s.id === form.id.trim())) {
      setFormError("A student with this ID already exists.");
      return;
    }
    if (editingStudent) {
      updateStudent({ ...form, id: editingStudent.id });
    } else {
      addStudent({ ...form, id: form.id.trim() });
    }
    setFormOpen(false);
  };

  const handleExportCsv = () => {
    const rows = filtered.map((s) => {
      const course = data.courses.find((c) => c.id === s.courseId);
      const batch = data.batches.find((b) => b.id === s.batchId);
      const feeRec = data.feeRecords.find((f) => f.studentId === s.id);
      const feeInfo = feeRec ? getFeeSummary(feeRec).status : "N/A";
      return {
        ID: s.id,
        Name: s.name,
        Grade: s.grade,
        Course: course?.name ?? "",
        Batch: batch?.name ?? "",
        Guardian: s.guardianName,
        Phone: s.guardianPhone,
        AdmissionDate: s.admissionDate,
        FeeStatus: feeInfo,
        Status: s.status,
      };
    });
    exportToCsv("vision-study-point-students.csv", rows);
  };

  const clearFilters = () => {
    setSearch("");
    setGradeFilter("All");
    setCourseFilter("All");
    setBatchFilter("All");
    setStatusFilter("All");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Student Management
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Enroll learners, manage batch placements, and inspect profiles
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="cream" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="coral" size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Students"
          value={String(stats.total)}
          supporting="Enrolled records"
          icon={GraduationCap}
          accent="forest"
        />
        <StatCard
          label="Active Students"
          value={String(stats.active)}
          supporting="Currently attending"
          icon={UserCheck}
          accent="gold"
        />
        <StatCard
          label="Inactive Students"
          value={String(stats.inactive)}
          supporting="Paused or completed"
          icon={UserX}
          accent="cream"
        />
        <StatCard
          label="New Admissions"
          value={String(stats.newThisMonth)}
          supporting="This month (Dec)"
          icon={UserPlus}
          accent="coral"
        />
      </div>

      {/* Pending Student Profile Update Requests */}
      {pendingProfileRequests.length > 0 && (
        <Card variant="cream" className="p-4 sm:p-5 space-y-3 border border-[#E8B75B]/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#073F32]">
                Pending Student Profile Update Requests ({pendingProfileRequests.length})
              </h2>
              <p className="text-xs text-[#4B5E58]">
                Submitted from the Student Portal — review before applying to official records
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {pendingProfileRequests.map((req) => {
              const st = data.students.find((s) => s.id === req.studentId);
              return (
                <div
                  key={req.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white p-3.5 border border-[#073F32]/10 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-bold text-[#073F32]">
                      {st?.name ?? req.studentId} ({req.studentId})
                    </p>
                    <p className="text-[#4B5E58]">
                      Requested: {req.requestedPhone} • {req.requestedEmail} • {req.requestedAddress}
                    </p>
                    {req.reason && (
                      <p className="text-[#FF7058] font-medium">Reason: {req.reason}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => approveProfileRequest(req.id)}
                    >
                      Approve & Apply
                    </Button>
                    <Button
                      variant="cream"
                      size="sm"
                      onClick={() => dismissProfileRequest(req.id)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, ID, phone..."
              className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-10 pr-3 text-xs font-medium text-[#172A24] focus:outline-none focus:border-[#073F32]"
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => {
              setGradeFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold text-[#172A24]"
            aria-label="Filter by class"
          >
            <option value="All">All Classes</option>
            {data.settings.classes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold text-[#172A24]"
            aria-label="Filter by course"
          >
            <option value="All">All Courses</option>
            {data.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={batchFilter}
            onChange={(e) => {
              setBatchFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold text-[#172A24]"
            aria-label="Filter by batch"
          >
            <option value="All">All Batches</option>
            {data.batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "All" | ActiveStatus);
                setPage(1);
              }}
              className="h-10 flex-1 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold text-[#172A24]"
              aria-label="Filter by status"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <button
              type="button"
              onClick={clearFilters}
              title="Clear filters"
              className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border border-[#073F32]/12 bg-white text-[#4B5E58] hover:text-[#073F32] cursor-pointer"
              aria-label="Clear filters"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Table */}
        {paginated.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-bold text-[#073F32]">
              No students match your filters
            </p>
            <p className="text-xs text-[#4B5E58]">
              Try clearing your search or adding a new student record.
            </p>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                  <th className="pb-3 pr-4">Student</th>
                  <th className="pb-3 pr-4">Class & Course</th>
                  <th className="pb-3 pr-4">Batch</th>
                  <th className="pb-3 pr-4">Guardian</th>
                  <th className="pb-3 pr-4">Admission</th>
                  <th className="pb-3 pr-4">Fee Status</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073F32]/8">
                {paginated.map((s) => {
                  const course = data.courses.find((c) => c.id === s.courseId);
                  const batch = data.batches.find((b) => b.id === s.batchId);
                  const feeRec = data.feeRecords.find((f) => f.studentId === s.id);
                  const feeStatus = feeRec ? getFeeSummary(feeRec).status : "Pending";

                  return (
                    <tr key={s.id} className="hover:bg-[#FCF9F4]/80">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: s.avatarColor }}
                          >
                            {s.name
                              .split(" ")
                              .map((p) => p[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div>
                            <p className="font-bold text-[#073F32]">{s.name}</p>
                            <p className="text-[11px] text-[#4B5E58]">{s.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#172A24] text-xs">
                          {s.grade}
                        </p>
                        <p className="text-[11px] text-[#4B5E58]">
                          {course?.name ?? "—"}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-[#073F32]">
                        {batch?.name ?? "Unassigned"}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="text-xs font-medium text-[#172A24]">
                          {s.guardianName}
                        </p>
                        <p className="text-[11px] text-[#4B5E58]">
                          {s.guardianPhone}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#4B5E58]">
                        {s.admissionDate}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge
                          tone={
                            feeStatus === "Paid"
                              ? "forest"
                              : feeStatus === "Partial"
                              ? "gold"
                              : "coral"
                          }
                        >
                          {feeStatus}
                        </Badge>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge tone={s.status === "Active" ? "forest" : "cream"}>
                          {s.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setProfileStudent(s)}
                            title="View profile"
                            className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            title="Edit student"
                            className="p-1.5 rounded-lg text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleStudentStatus(s.id)}
                            title={
                              s.status === "Active" ? "Deactivate" : "Activate"
                            }
                            className="p-1.5 rounded-lg text-[#9B690C] hover:bg-[#E8B75B]/20 cursor-pointer"
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(s)}
                            title="Delete record"
                            className="p-1.5 rounded-lg text-[#FF7058] hover:bg-[#FF7058]/12 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </Card>

      {/* Add / Edit Student Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? "Edit Student Record" : "Enroll New Student"}
        subtitle="Changes automatically sync with batches and fee records."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Siddharth Nair"
            />
            <Input
              label="Student ID"
              required
              disabled={Boolean(editingStudent)}
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
            />
            <Input
              label="Date of Birth"
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
            />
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
            <Input
              label="Parent / Guardian Name"
              required
              value={form.guardianName}
              onChange={(e) =>
                setForm({ ...form, guardianName: e.target.value })
              }
            />
            <Input
              label="Parent Phone"
              required
              value={form.guardianPhone}
              onChange={(e) =>
                setForm({ ...form, guardianPhone: e.target.value })
              }
              placeholder="+91 98XXX XXXXX"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Admission Date"
              type="date"
              value={form.admissionDate}
              onChange={(e) =>
                setForm({ ...form, admissionDate: e.target.value })
              }
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Class / Grade
              </label>
              <select
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.settings.classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Course
              </label>
              <select
                value={form.courseId}
                onChange={(e) => {
                  const nextCourseId = e.target.value;
                  const matchingBatch = data.batches.find(
                    (b) => b.courseId === nextCourseId
                  );
                  setForm({
                    ...form,
                    courseId: nextCourseId,
                    batchId: matchingBatch?.id ?? form.batchId,
                  });
                }}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Batch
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
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Avatar Accent
              </label>
              <div className="flex items-center gap-2.5 h-12">
                {AVATAR_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm({ ...form, avatarColor: color })}
                    className={`h-8 w-8 rounded-full border-2 cursor-pointer ${
                      form.avatarColor === color
                        ? "border-[#172A24] scale-110"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Choose avatar color ${color}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <Input
            label="Residential Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />

          {formError && (
            <p className="text-xs font-semibold text-[#FF7058]">{formError}</p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="cream" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingStudent ? "Save Changes" : "Confirm Enrollment"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Student Profile Modal */}
      <Modal
        open={Boolean(profileStudent)}
        onClose={() => setProfileStudent(null)}
        title={profileStudent?.name ?? "Student Profile"}
        subtitle={`${profileStudent?.id ?? ""} • ${profileStudent?.grade ?? ""}`}
        size="lg"
      >
        {profileStudent && (() => {
          const course = data.courses.find(
            (c) => c.id === profileStudent.courseId
          );
          const batch = data.batches.find(
            (b) => b.id === profileStudent.batchId
          );
          const feeRec = data.feeRecords.find(
            (f) => f.studentId === profileStudent.id
          );
          const feeInfo = feeRec
            ? getFeeSummary(feeRec)
            : { netFee: 0, balance: 0, status: "Pending" };
          const studentAttendance = data.attendance.filter(
            (a) => a.studentId === profileStudent.id
          );
          const presentCount = studentAttendance.filter(
            (a) => a.status === "Present" || a.status === "Late"
          ).length;
          const attPct =
            studentAttendance.length > 0
              ? Math.round((presentCount / studentAttendance.length) * 100)
              : 100;
          const results = data.examResults.filter(
            (r) => r.studentId === profileStudent.id
          );

          return (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Card variant="cream" className="p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase text-[#4B5E58]">
                    Personal & Guardian
                  </p>
                  <p className="text-sm font-bold text-[#073F32]">
                    {profileStudent.name} ({profileStudent.gender})
                  </p>
                  <p className="text-xs text-[#4B5E58]">
                    DOB: {profileStudent.dob} • {profileStudent.email || "—"}
                  </p>
                  <p className="text-xs text-[#172A24]">
                    Guardian: {profileStudent.guardianName} (
                    {profileStudent.guardianPhone})
                  </p>
                  <p className="text-xs text-[#4B5E58]">
                    {profileStudent.address || "Bengaluru"}
                  </p>
                </Card>

                <Card variant="cream" className="p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase text-[#4B5E58]">
                    Academic & Enrollment
                  </p>
                  <p className="text-sm font-bold text-[#073F32]">
                    {course?.name}
                  </p>
                  <p className="text-xs text-[#172A24]">
                    Batch: {batch?.name} ({batch?.room})
                  </p>
                  <p className="text-xs text-[#4B5E58]">
                    Admitted: {profileStudent.admissionDate}
                  </p>
                  <Badge
                    tone={
                      profileStudent.status === "Active" ? "forest" : "coral"
                    }
                  >
                    {profileStudent.status}
                  </Badge>
                </Card>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Card className="p-4">
                  <p className="text-xs text-[#4B5E58]">Fee Balance</p>
                  <p className="text-lg font-extrabold text-[#073F32]">
                    ₹{feeInfo.balance.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-[#4B5E58]">
                    Status: {feeInfo.status}
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-[#4B5E58]">Attendance Rate</p>
                  <p className="text-lg font-extrabold text-[#073F32]">
                    {attPct}%
                  </p>
                  <p className="text-[11px] text-[#4B5E58]">
                    {studentAttendance.length} recorded sessions
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-[#4B5E58]">Exam Results</p>
                  <p className="text-lg font-extrabold text-[#073F32]">
                    {results.length}
                  </p>
                  <p className="text-[11px] text-[#4B5E58]">Published scores</p>
                </Card>
              </div>

              {results.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4B5E58]">
                    Recent Examination Performance
                  </p>
                  <div className="space-y-2">
                    {results.map((r) => {
                      const exam = data.examinations.find(
                        (e) => e.id === r.examId
                      );
                      return (
                        <div
                          key={r.id}
                          className="flex items-center justify-between rounded-xl bg-[#FCF9F4] p-3 text-xs border border-[#073F32]/8"
                        >
                          <div>
                            <p className="font-bold text-[#073F32]">
                              {exam?.name ?? r.subject}
                            </p>
                            <p className="text-[#4B5E58]">{r.remarks}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-[#073F32]">
                              {r.marksObtained} / {r.maxMarks}
                            </p>
                            <Badge tone="gold">{r.grade}</Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteStudent(deleteTarget.id);
        }}
        title="Delete Demo Student Record?"
        description={`This will permanently remove ${deleteTarget?.name} and their associated demo fee and attendance records.`}
        confirmLabel="Delete Student"
      />
    </div>
  );
}
