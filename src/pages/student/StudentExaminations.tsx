import { useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Printer,
  Search,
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
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStudent } from "@/hooks/useActiveStudent";
import { calculateGrade } from "@/lib/adminUtils";

export function StudentExaminations() {
  const { data } = useAdminData();
  const { student, course, batch, exams, results } = useActiveStudent();

  const [tab, setTab] = useState<"results" | "schedule">("results");
  const [search, setSearch] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  const filteredExams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter(
      (ex) =>
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.subject.toLowerCase().includes(q)
    );
  }, [exams, search]);

  const metrics = useMemo(() => {
    if (results.length === 0) {
      return { avgPct: 0, highestPct: 0, completed: 0 };
    }
    const pcts = results.map((r) => (r.marksObtained / r.maxMarks) * 100);
    return {
      avgPct: Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length),
      highestPct: Math.round(Math.max(...pcts)),
      completed: results.length,
    };
  }, [results]);

  const subjectChart = useMemo(() => {
    return results.map((r) => ({
      subject: r.subject,
      percentage: Math.round((r.marksObtained / r.maxMarks) * 100),
    }));
  }, [results]);

  if (!student) return null;

  const totalObt = results.reduce((s, r) => s + r.marksObtained, 0);
  const totalMax = results.reduce((s, r) => s + r.maxMarks, 0);
  const overallPct = totalMax > 0 ? Math.round((totalObt / totalMax) * 100) : 0;
  const overallGrade = calculateGrade(overallPct);
  const passed = overallPct >= data.settings.passPercentage;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Examinations & Results
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            View your exam schedule, subject-wise marks, and printable report
            card
          </p>
        </div>
        {results.length > 0 && (
          <Button
            variant="coral"
            size="sm"
            onClick={() => setReportOpen(true)}
          >
            <FileSpreadsheet className="h-4 w-4" />
            View Report Card
          </Button>
        )}
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Overall Average"
          value={`${metrics.avgPct}%`}
          supporting="Across published marks"
          icon={BarChart3}
          accent="forest"
        />
        <StatCard
          label="Highest Score"
          value={`${metrics.highestPct}%`}
          supporting="Personal best"
          icon={Trophy}
          accent="gold"
        />
        <StatCard
          label="Evaluated Exams"
          value={String(metrics.completed)}
          supporting="Results published"
          icon={CheckCircle2}
          accent="cream"
        />
        <StatCard
          label="Scheduled Exams"
          value={String(exams.filter((e) => e.status === "Scheduled").length)}
          supporting="Upcoming assessments"
          icon={ClipboardCheck}
          accent="coral"
        />
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-full bg-white p-1 border border-[#073F32]/10">
        <button
          type="button"
          onClick={() => setTab("results")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "results" ? "bg-[#073F32] text-white" : "text-[#4B5E58]"
          }`}
        >
          My Results ({results.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("schedule")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
            tab === "schedule" ? "bg-[#073F32] text-white" : "text-[#4B5E58]"
          }`}
        >
          Exam Schedule ({exams.length})
        </button>
      </div>

      {tab === "results" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Subject-Wise Performance (%)
            </h2>
            {subjectChart.length === 0 ? (
              <p className="text-xs text-[#4B5E58] py-10 text-center">
                No exam results published yet.
              </p>
            ) : (
              <div className="h-56 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectChart}>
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
                      dataKey="percentage"
                      name="Score %"
                      fill="#073F32"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="lg:col-span-7 p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Published Marks
            </h2>
            {results.length === 0 ? (
              <p className="text-xs text-[#4B5E58] py-8 text-center">
                Your marks will appear here once faculty publish them.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                      <th className="pb-2.5 pr-4">Examination</th>
                      <th className="pb-2.5 pr-4">Subject</th>
                      <th className="pb-2.5 pr-4">Marks</th>
                      <th className="pb-2.5 pr-4">Grade</th>
                      <th className="pb-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#073F32]/8">
                    {results.map((r) => {
                      const ex = exams.find((e) => e.id === r.examId);
                      const pct = Math.round((r.marksObtained / r.maxMarks) * 100);
                      const pass = pct >= data.settings.passPercentage;
                      return (
                        <tr key={r.id}>
                          <td className="py-3 pr-4 font-bold text-[#073F32]">
                            {ex?.name ?? "Assessment"}
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#172A24]">
                            {r.subject}
                          </td>
                          <td className="py-3 pr-4 font-bold">
                            {r.marksObtained}/{r.maxMarks} ({pct}%)
                          </td>
                          <td className="py-3 pr-4">
                            <Badge tone="gold">{r.grade}</Badge>
                          </td>
                          <td className="py-3">
                            <Badge tone={pass ? "forest" : "coral"}>
                              {pass ? "Pass" : "Review"}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      ) : (
        <Card className="p-5 space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exam or subject..."
              className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-10 pr-3 text-xs"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredExams.map((ex) => (
              <div
                key={ex.id}
                className="rounded-2xl bg-[#FCF9F4] p-4 border border-[#073F32]/10 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Badge tone="forest">{ex.examType}</Badge>
                  <Badge
                    tone={ex.status === "Completed" ? "gold" : "coral"}
                  >
                    {ex.status}
                  </Badge>
                </div>
                <h3 className="text-base font-extrabold text-[#073F32]">
                  {ex.name}
                </h3>
                <p className="text-xs text-[#4B5E58]">
                  Subject: <strong>{ex.subject}</strong> • {ex.duration} • Max{" "}
                  {ex.totalMarks} Marks
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#073F32]">
                  <Calendar className="h-3.5 w-3.5 text-[#FF7058]" />
                  {ex.examDate}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Printable Report Card Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Academic Report Card"
        size="lg"
      >
        <div className="space-y-5">
          <div className="rounded-3xl border-2 border-[#073F32]/15 bg-[#FCF9F4] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#073F32]/12 pb-4">
              <BrandLogo size="md" showTagline />
              <div className="text-right">
                <Badge tone="forest">Student Progress Report</Badge>
                <p className="text-xs text-[#4B5E58] mt-1">
                  Session {data.settings.academicYear}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-[#4B5E58]">Student</p>
                <p className="font-extrabold text-[#073F32]">{student.name}</p>
              </div>
              <div>
                <p className="text-[#4B5E58]">ID & Class</p>
                <p className="font-bold">
                  {student.id} • {student.grade}
                </p>
              </div>
              <div>
                <p className="text-[#4B5E58]">Course / Batch</p>
                <p className="font-bold">
                  {course?.code} • {batch?.name}
                </p>
              </div>
            </div>

            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#073F32]/12 text-[#4B5E58]">
                  <th className="py-2">Subject</th>
                  <th className="py-2">Marks</th>
                  <th className="py-2">Max</th>
                  <th className="py-2">Grade</th>
                  <th className="py-2">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073F32]/8">
                {results.map((r) => (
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
                <p className="text-[11px] opacity-75">Total Marks</p>
                <p className="text-lg font-extrabold text-[#E8B75B]">
                  {totalObt} / {totalMax}
                </p>
              </div>
              <div>
                <p className="text-[11px] opacity-75">Percentage</p>
                <p className="text-lg font-extrabold">
                  {overallPct}% ({overallGrade})
                </p>
              </div>
              <div>
                <p className="text-[11px] opacity-75">Status</p>
                <p className="text-lg font-extrabold text-[#FF7058] inline-flex items-center gap-1 justify-center">
                  <Award className="h-4 w-4" />
                  {passed ? "PASS" : "REVIEW"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setReportOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print Report Card
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
