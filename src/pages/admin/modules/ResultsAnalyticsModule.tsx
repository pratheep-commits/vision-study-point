import { useMemo, useState, type FormEvent } from "react";
import {
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Plus,
  Printer,
  Trophy,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/admin/StatCard";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import { calculateGrade } from "@/lib/adminUtils";

export function ResultsAnalyticsModule() {
  const { data, saveExamResult } = useAdminData();

  const [examFilter, setExamFilter] = useState("All");
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [reportStudentId, setReportStudentId] = useState<string | null>(null);

  const [form, setForm] = useState({
    examId: data.examinations[0]?.id ?? "",
    studentId: data.students[0]?.id ?? "",
    subject: data.examinations[0]?.subject ?? "Physics",
    marksObtained: "85",
    maxMarks: String(data.examinations[0]?.totalMarks ?? 100),
    remarks: "Strong performance",
  });
  const [entryError, setEntryError] = useState<string | null>(null);

  const filteredResults = useMemo(() => {
    return data.examResults
      .filter((r) => examFilter === "All" || r.examId === examFilter)
      .sort(
        (a, b) =>
          b.marksObtained / b.maxMarks - a.marksObtained / a.maxMarks
      );
  }, [data.examResults, examFilter]);

  const metrics = useMemo(() => {
    if (filteredResults.length === 0) {
      return { avgPct: 0, passPct: 0, highestPct: 0 };
    }
    const pcts = filteredResults.map(
      (r) => (r.marksObtained / r.maxMarks) * 100
    );
    const avgPct = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
    const passCount = pcts.filter(
      (p) => p >= data.settings.passPercentage
    ).length;
    const passPct = Math.round((passCount / pcts.length) * 100);
    const highestPct = Math.round(Math.max(...pcts));
    return { avgPct, passPct, highestPct };
  }, [filteredResults, data.settings.passPercentage]);

  const subjectChartData = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    data.examResults.forEach((r) => {
      const pct = (r.marksObtained / r.maxMarks) * 100;
      const cur = map.get(r.subject) ?? { sum: 0, count: 0 };
      map.set(r.subject, { sum: cur.sum + pct, count: cur.count + 1 });
    });
    return Array.from(map.entries()).map(([subject, val]) => ({
      subject,
      average: Math.round(val.sum / val.count),
    }));
  }, [data.examResults]);

  const handleEntrySubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = saveExamResult({
      examId: form.examId,
      studentId: form.studentId,
      subject: form.subject,
      marksObtained: Number(form.marksObtained) || 0,
      maxMarks: Number(form.maxMarks) || 100,
      remarks: form.remarks.trim(),
    });
    if (err) {
      setEntryError(err);
      return;
    }
    setEntryError(null);
    setEntryModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Results & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Enter marks, inspect rank lists, and generate printable report cards
          </p>
        </div>
        <Button
          variant="coral"
          size="sm"
          onClick={() => {
            setEntryError(null);
            setEntryModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Enter Exam Marks
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Examinations"
          value={String(data.examinations.length)}
          supporting="Tracked assessments"
          icon={ClipboardCheck}
          accent="forest"
        />
        <StatCard
          label="Average Score"
          value={`${metrics.avgPct}%`}
          supporting="Across filtered results"
          icon={BarChart3}
          accent="gold"
        />
        <StatCard
          label="Pass Percentage"
          value={`${metrics.passPct}%`}
          supporting={`Threshold ≥ ${data.settings.passPercentage}%`}
          icon={CheckCircle2}
          accent="cream"
        />
        <StatCard
          label="Highest Score"
          value={`${metrics.highestPct}%`}
          supporting="Top scholar benchmark"
          icon={Trophy}
          accent="coral"
        />
      </div>

      {/* Subject Performance Chart + Rank List */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-5 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#073F32]">
              Subject-Wise Average (%)
            </h2>
            <p className="text-xs text-[#4B5E58]">
              Average percentage across published results
            </p>
          </div>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#073F32"
                  strokeOpacity={0.08}
                />
                <XAxis
                  dataKey="subject"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#4B5E58", fontSize: 11, fontWeight: 600 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#4B5E58", fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="average"
                  name="Avg %"
                  fill="#073F32"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Merit & Rank List
            </h2>
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="h-9 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold"
            >
              <option value="All">All Examinations</option>
              {data.examinations.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                  <th className="pb-2.5 pr-3">Rank</th>
                  <th className="pb-2.5 pr-3">Student</th>
                  <th className="pb-2.5 pr-3">Exam / Subject</th>
                  <th className="pb-2.5 pr-3">Score</th>
                  <th className="pb-2.5 pr-3">Grade</th>
                  <th className="pb-2.5 text-right">Report Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073F32]/8">
                {filteredResults.map((res, idx) => {
                  const st = data.students.find((s) => s.id === res.studentId);
                  const ex = data.examinations.find((e) => e.id === res.examId);
                  const pct = Math.round((res.marksObtained / res.maxMarks) * 100);
                  return (
                    <tr key={res.id}>
                      <td className="py-3 pr-3 font-extrabold text-[#FF7058]">
                        #{idx + 1}
                      </td>
                      <td className="py-3 pr-3 font-bold text-[#073F32]">
                        {st?.name ?? res.studentId}
                      </td>
                      <td className="py-3 pr-3 text-xs text-[#4B5E58]">
                        {ex?.name} ({res.subject})
                      </td>
                      <td className="py-3 pr-3 font-bold text-[#172A24]">
                        {res.marksObtained}/{res.maxMarks} ({pct}%)
                      </td>
                      <td className="py-3 pr-3">
                        <Badge tone="gold">{res.grade}</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setReportStudentId(res.studentId)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#073F32] hover:text-[#FF7058] cursor-pointer"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          Report Card
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Enter Marks Modal */}
      <Modal
        open={entryModalOpen}
        onClose={() => setEntryModalOpen(false)}
        title="Enter Examination Marks"
        subtitle="Marks cannot exceed Maximum Marks; grades are calculated automatically."
      >
        <form onSubmit={handleEntrySubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Examination
              </label>
              <select
                value={form.examId}
                onChange={(e) => {
                  const ex = data.examinations.find(
                    (x) => x.id === e.target.value
                  );
                  setForm({
                    ...form,
                    examId: e.target.value,
                    subject: ex?.subject ?? form.subject,
                    maxMarks: String(ex?.totalMarks ?? 100),
                  });
                }}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.examinations.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Student
              </label>
              <select
                value={form.studentId}
                onChange={(e) =>
                  setForm({ ...form, studentId: e.target.value })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {data.students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.id})
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <Input
              label="Maximum Marks"
              type="number"
              required
              value={form.maxMarks}
              onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
            />
            <Input
              label="Marks Obtained"
              type="number"
              required
              value={form.marksObtained}
              onChange={(e) =>
                setForm({ ...form, marksObtained: e.target.value })
              }
            />
            <Input
              label="Remarks"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
            />
          </div>
          {entryError && (
            <p className="text-xs font-semibold text-[#FF7058]">{entryError}</p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setEntryModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Marks
            </Button>
          </div>
        </form>
      </Modal>

      {/* Printable Student Report Card Modal */}
      <Modal
        open={Boolean(reportStudentId)}
        onClose={() => setReportStudentId(null)}
        title="Student Report Card"
        size="lg"
      >
        {reportStudentId && (() => {
          const st = data.students.find((s) => s.id === reportStudentId);
          const batch = data.batches.find((b) => b.id === st?.batchId);
          const stResults = data.examResults.filter(
            (r) => r.studentId === reportStudentId
          );
          const totalObt = stResults.reduce((s, r) => s + r.marksObtained, 0);
          const totalMax = stResults.reduce((s, r) => s + r.maxMarks, 0);
          const pct = totalMax > 0 ? Math.round((totalObt / totalMax) * 100) : 0;
          const overallGrade = calculateGrade(pct);
          const passed = pct >= data.settings.passPercentage;

          return (
            <div className="space-y-5">
              <div className="rounded-3xl border-2 border-[#073F32]/15 bg-[#FCF9F4] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#073F32]/12 pb-4">
                  <BrandLogo size="md" showTagline />
                  <div className="text-right">
                    <Badge tone="forest">Academic Performance Report</Badge>
                    <p className="text-xs text-[#4B5E58] mt-1">
                      Session {data.settings.academicYear}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-[#4B5E58]">Student Name</p>
                    <p className="font-extrabold text-[#073F32] text-sm">
                      {st?.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#4B5E58]">Student ID</p>
                    <p className="font-bold text-[#172A24]">{st?.id}</p>
                  </div>
                  <div>
                    <p className="text-[#4B5E58]">Batch</p>
                    <p className="font-bold text-[#172A24]">{batch?.name}</p>
                  </div>
                </div>

                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#073F32]/12 text-[#4B5E58]">
                      <th className="py-2">Subject</th>
                      <th className="py-2">Marks Obtained</th>
                      <th className="py-2">Max Marks</th>
                      <th className="py-2">Grade</th>
                      <th className="py-2">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#073F32]/8">
                    {stResults.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 font-bold text-[#073F32]">
                          {r.subject}
                        </td>
                        <td className="py-2.5 font-semibold">{r.marksObtained}</td>
                        <td className="py-2.5">{r.maxMarks}</td>
                        <td className="py-2.5 font-bold text-[#9B690C]">
                          {r.grade}
                        </td>
                        <td className="py-2.5 text-[#4B5E58]">{r.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="grid grid-cols-3 gap-3 rounded-2xl bg-[#073F32] p-4 text-white text-center">
                  <div>
                    <p className="text-[11px] opacity-75">Total Score</p>
                    <p className="text-lg font-extrabold text-[#E8B75B]">
                      {totalObt} / {totalMax}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] opacity-75">Overall Percentage</p>
                    <p className="text-lg font-extrabold">
                      {pct}% ({overallGrade})
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] opacity-75">Result Status</p>
                    <p className="text-lg font-extrabold text-[#FF7058] inline-flex items-center gap-1 justify-center">
                      <Award className="h-4 w-4" />
                      {passed ? "PASS" : "NEEDS REVIEW"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="cream" onClick={() => setReportStudentId(null)}>
                  Close
                </Button>
                <Button variant="primary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Print Report Card
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
