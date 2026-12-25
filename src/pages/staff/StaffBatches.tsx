import { useCallback, useMemo, useState } from "react";
import { ArrowUpDown, Eye, Search, Users } from "lucide-react";
import { Modal } from "@/components/admin/shared/Modal";
import { Pagination } from "@/components/admin/shared/Pagination";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";
import type { Student } from "@/types/admin";

const PAGE_SIZE = 6;

export function StaffBatches() {
  const { data } = useAdminData();
  const { staffMember, assignedBatches, assignedStudents } = useActiveStaff();

  const [selectedBatchId, setSelectedBatchId] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "attendance">("name");
  const [page, setPage] = useState(1);
  const [viewStudent, setViewStudent] = useState<Student | null>(null);

  const getStudentAttendancePct = useCallback(
    (studentId: string) => {
      const recs = data.attendance.filter((a) => a.studentId === studentId);
      if (recs.length === 0) return 100;
      const present = recs.filter(
        (r) => r.status === "Present" || r.status === "Late"
      ).length;
      return Math.round((present / recs.length) * 100);
    },
    [data.attendance]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = assignedStudents.filter((s) => {
      if (selectedBatchId !== "All" && s.batchId !== selectedBatchId) {
        return false;
      }
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "attendance") {
        return getStudentAttendancePct(b.id) - getStudentAttendancePct(a.id);
      }
      return a.name.localeCompare(b.name);
    });
  }, [assignedStudents, selectedBatchId, search, sortBy, getStudentAttendancePct]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filteredStudents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  if (!staffMember) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          My Batches & Students
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          View your assigned batches, student attendance rates, and academic
          progress
        </p>
      </div>

      {/* Assigned Batch Cards */}
      {assignedBatches.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#4B5E58]">
          No batches have been assigned to you yet. Contact the Administrator.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assignedBatches.map((b) => {
            const course = data.courses.find((c) => c.id === b.courseId);
            const count = assignedStudents.filter(
              (s) => s.batchId === b.id
            ).length;
            const isSelected = selectedBatchId === b.id;

            return (
              <Card
                key={b.id}
                hoverable
                onClick={() => {
                  setSelectedBatchId(isSelected ? "All" : b.id);
                  setPage(1);
                }}
                className={`p-5 cursor-pointer space-y-3 border-2 ${
                  isSelected
                    ? "border-[#FF7058] bg-[#FFFDF9]"
                    : "border-transparent"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Badge tone="forest">{b.room}</Badge>
                  <Badge tone={b.status === "Active" ? "gold" : "cream"}>
                    {b.status}
                  </Badge>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#073F32]">
                    {b.name}
                  </h3>
                  <p className="text-xs text-[#4B5E58]">
                    {course?.name} • {b.grade}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#073F32]/8 text-xs">
                  <span className="text-[#4B5E58]">{b.schedule}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#073F32]">
                    <Users className="h-3.5 w-3.5 text-[#FF7058]" />
                    {count}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Scoped Student Directory */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#073F32]">
              Student Directory
            </h2>
            <p className="text-xs text-[#4B5E58]">
              Showing{" "}
              {selectedBatchId === "All"
                ? "all assigned batches"
                : data.batches.find((b) => b.id === selectedBatchId)?.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search student..."
                className="h-9 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-9 pr-3 text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === "name" ? "attendance" : "name"
                )
              }
              className="inline-flex items-center gap-1.5 h-9 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-bold text-[#073F32] cursor-pointer"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              Sort: {sortBy === "name" ? "Name" : "Attendance"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                <th className="pb-3 pr-4">Student</th>
                <th className="pb-3 pr-4">Batch</th>
                <th className="pb-3 pr-4">Parent Contact</th>
                <th className="pb-3 pr-4">Attendance</th>
                <th className="pb-3 pr-4">Avg Exam Score</th>
                <th className="pb-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#073F32]/8">
              {paginated.map((st) => {
                const batch = data.batches.find((b) => b.id === st.batchId);
                const attPct = getStudentAttendancePct(st.id);
                const stResults = data.examResults.filter(
                  (r) => r.studentId === st.id
                );
                const avgPct =
                  stResults.length > 0
                    ? Math.round(
                        stResults.reduce(
                          (s, r) => s + (r.marksObtained / r.maxMarks) * 100,
                          0
                        ) / stResults.length
                      )
                    : null;

                return (
                  <tr key={st.id} className="hover:bg-[#FCF9F4]/80">
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-[#073F32]">{st.name}</p>
                      <p className="text-[11px] text-[#4B5E58]">
                        {st.id} • {st.grade}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-semibold">
                      {batch?.name}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#4B5E58]">
                      {st.guardianPhone}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge tone={attPct >= 75 ? "forest" : "coral"}>
                        {attPct}%
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-bold text-[#073F32]">
                      {avgPct !== null ? `${avgPct}%` : "No exams yet"}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setViewStudent(st)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#073F32] hover:bg-[#073F32]/10 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={filteredStudents.length}
          onPageChange={setPage}
        />
      </Card>

      {/* Read-only Student Profile Modal */}
      <Modal
        open={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
        title={viewStudent?.name ?? "Student Profile"}
        subtitle={`${viewStudent?.id ?? ""} • Read-only Academic View`}
      >
        {viewStudent && (() => {
          const batch = data.batches.find((b) => b.id === viewStudent.batchId);
          const results = data.examResults.filter(
            (r) => r.studentId === viewStudent.id
          );
          return (
            <div className="space-y-4 text-xs">
              <div className="rounded-2xl bg-[#FCF9F4] p-4 space-y-1.5 border border-[#073F32]/8">
                <p>
                  <strong>Batch:</strong> {batch?.name} ({viewStudent.grade})
                </p>
                <p>
                  <strong>Guardian:</strong> {viewStudent.guardianName} (
                  {viewStudent.guardianPhone})
                </p>
                <p>
                  <strong>Attendance Rate:</strong>{" "}
                  {getStudentAttendancePct(viewStudent.id)}%
                </p>
              </div>
              <div className="space-y-2">
                <p className="font-bold uppercase text-[#4B5E58]">
                  Published Exam Scores
                </p>
                {results.length === 0 ? (
                  <p className="text-[#4B5E58]">No exam marks recorded yet.</p>
                ) : (
                  results.map((r) => (
                    <div
                      key={r.id}
                      className="flex justify-between rounded-xl bg-[#F7F1E6] p-3"
                    >
                      <span className="font-bold text-[#073F32]">
                        {r.subject}
                      </span>
                      <span className="font-extrabold">
                        {r.marksObtained}/{r.maxMarks} ({r.grade})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
