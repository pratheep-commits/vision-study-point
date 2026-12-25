import { useMemo, useState, type FormEvent } from "react";
import { Award, ClipboardCheck, Edit3 } from "lucide-react";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";
import { calculateGrade } from "@/lib/adminUtils";
import type { Examination } from "@/types/admin";

export function StaffExaminations() {
  const { data, saveExamResult } = useAdminData();
  const { staffMember, assignedBatches, assignedStudents, assignedExams } =
    useActiveStaff();

  const [selectedExam, setSelectedExam] = useState<Examination | null>(null);
  const [studentId, setStudentId] = useState("");
  const [marksObtained, setMarksObtained] = useState("80");
  const [remarks, setRemarks] = useState("Good conceptual grasp");
  const [entryError, setEntryError] = useState<string | null>(null);

  const openMarksModal = (exam: Examination) => {
    const eligible = assignedStudents.filter(
      (s) => s.batchId === exam.batchId && s.status === "Active"
    );
    const firstId = eligible[0]?.id ?? "";
    const existing = data.examResults.find(
      (r) => r.examId === exam.id && r.studentId === firstId
    );
    setSelectedExam(exam);
    setStudentId(firstId);
    setMarksObtained(String(existing?.marksObtained ?? 80));
    setRemarks(existing?.remarks ?? "Good conceptual grasp");
    setEntryError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedExam || !studentId) return;
    const err = saveExamResult({
      examId: selectedExam.id,
      studentId,
      subject: selectedExam.subject,
      marksObtained: Number(marksObtained),
      maxMarks: selectedExam.totalMarks,
      remarks: remarks.trim(),
    });
    if (err) {
      setEntryError(err);
      return;
    }
    setSelectedExam(null);
  };

  const scopedResults = useMemo(() => {
    const examIds = new Set(assignedExams.map((e) => e.id));
    return data.examResults.filter((r) => examIds.has(r.examId));
  }, [data.examResults, assignedExams]);

  const previewPct = selectedExam
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(
            ((Number(marksObtained) || 0) / selectedExam.totalMarks) * 100
          )
        )
      )
    : 0;

  if (!staffMember) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          Examinations & Marks Entry
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          Enter and review student marks for your assigned subjects and batches
        </p>
      </div>

      {/* Assigned Exams */}
      <div className="grid gap-4 md:grid-cols-2">
        {assignedExams.length === 0 ? (
          <Card className="p-8 text-center text-sm text-[#4B5E58] md:col-span-2">
            No examinations scheduled for your assigned subjects and batches.
          </Card>
        ) : (
          assignedExams.map((ex) => {
            const batch = assignedBatches.find((b) => b.id === ex.batchId);
            const batchStudents = assignedStudents.filter(
              (s) => s.batchId === ex.batchId && s.status === "Active"
            );
            const gradedCount = batchStudents.filter((st) =>
              data.examResults.some(
                (r) => r.examId === ex.id && r.studentId === st.id
              )
            ).length;

            return (
              <Card key={ex.id} className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073F32]/10 text-[#073F32]">
                      <ClipboardCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#073F32]">
                        {ex.name}
                      </h3>
                      <p className="text-xs text-[#4B5E58]">
                        {ex.examType} • {ex.subject} • {batch?.name}
                      </p>
                    </div>
                  </div>
                  <Badge tone={ex.status === "Completed" ? "forest" : "gold"}>
                    {ex.status}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs text-[#4B5E58] pt-2 border-t border-[#073F32]/8">
                  <span>
                    Date: <strong>{ex.examDate}</strong> • Max{" "}
                    <strong>{ex.totalMarks}</strong>
                  </span>
                  <span className="font-bold text-[#073F32]">
                    {gradedCount} / {batchStudents.length} Graded
                  </span>
                </div>

                <Button
                  variant="coral"
                  size="sm"
                  className="w-full"
                  disabled={batchStudents.length === 0}
                  onClick={() => openMarksModal(ex)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Enter / Update Marks
                </Button>
              </Card>
            );
          })
        )}
      </div>

      {/* Published Scoped Results */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#073F32]">
            Submitted Marks ({scopedResults.length})
          </h2>
          <Award className="h-5 w-5 text-[#E8B75B]" />
        </div>

        {scopedResults.length === 0 ? (
          <p className="text-xs text-[#4B5E58]">No marks entered yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                  <th className="pb-2.5 pr-4">Student</th>
                  <th className="pb-2.5 pr-4">Examination</th>
                  <th className="pb-2.5 pr-4">Score</th>
                  <th className="pb-2.5 pr-4">Percentage</th>
                  <th className="pb-2.5 pr-4">Grade</th>
                  <th className="pb-2.5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073F32]/8">
                {scopedResults.map((res) => {
                  const st = assignedStudents.find(
                    (s) => s.id === res.studentId
                  );
                  const ex = assignedExams.find((e) => e.id === res.examId);
                  const pct = Math.round(
                    (res.marksObtained / res.maxMarks) * 100
                  );
                  return (
                    <tr key={res.id}>
                      <td className="py-3 pr-4 font-bold text-[#073F32]">
                        {st?.name ?? res.studentId}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#4B5E58]">
                        {ex?.name}
                      </td>
                      <td className="py-3 pr-4 font-bold">
                        {res.marksObtained} / {res.maxMarks}
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold">{pct}%</td>
                      <td className="py-3 pr-4">
                        <Badge tone="gold">{res.grade}</Badge>
                      </td>
                      <td className="py-3 text-xs text-[#4B5E58]">
                        {res.remarks}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Marks Entry Modal */}
      <Modal
        open={Boolean(selectedExam)}
        onClose={() => setSelectedExam(null)}
        title={`Marks Entry — ${selectedExam?.name ?? ""}`}
        subtitle={`Subject: ${selectedExam?.subject ?? ""} • Max Marks: ${selectedExam?.totalMarks ?? 100}`}
      >
        {selectedExam && (() => {
          const eligible = assignedStudents.filter(
            (s) => s.batchId === selectedExam.batchId && s.status === "Active"
          );
          return (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                  Select Student
                </label>
                <select
                  value={studentId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setStudentId(nextId);
                    const existing = data.examResults.find(
                      (r) =>
                        r.examId === selectedExam.id && r.studentId === nextId
                    );
                    if (existing) {
                      setMarksObtained(String(existing.marksObtained));
                      setRemarks(existing.remarks);
                    }
                  }}
                  className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
                >
                  {eligible.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={`Marks Obtained (0 – ${selectedExam.totalMarks})`}
                  type="number"
                  required
                  value={marksObtained}
                  onChange={(e) => setMarksObtained(e.target.value)}
                />
                <div className="rounded-2xl bg-[#FCF9F4] p-3 border border-[#073F32]/10 flex flex-col justify-center">
                  <span className="text-[11px] font-semibold uppercase text-[#4B5E58]">
                    Auto Grade Preview
                  </span>
                  <span className="text-base font-extrabold text-[#073F32]">
                    {previewPct}% • Grade {calculateGrade(previewPct)}
                  </span>
                </div>
              </div>

              <Input
                label="Faculty Remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />

              {entryError && (
                <p className="text-xs font-semibold text-[#FF7058]">
                  {entryError}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  variant="cream"
                  onClick={() => setSelectedExam(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save Student Marks
                </Button>
              </div>
            </form>
          );
        })()}
      </Modal>
    </div>
  );
}
