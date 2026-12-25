import { BookOpen, Calendar, FileText, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useActiveStudent } from "@/hooks/useActiveStudent";

export function StudentCourses() {
  const {
    student,
    course,
    batch,
    batchTeacher,
    sessions,
    results,
    materials,
  } = useActiveStudent();

  if (!student || !course) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          My Courses & Batch
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          Your active academic track, subjects, assigned mentors, and batch
          schedule
        </p>
      </div>

      {/* Main Enrolled Course Card */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge tone="forest">{course.code}</Badge>
              <Badge tone="gold">{student.status}</Badge>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#073F32]">
              {course.name}
            </h2>
            <p className="text-xs text-[#4B5E58]">{course.description}</p>
          </div>
          <div className="rounded-2xl bg-[#FCF9F4] p-4 border border-[#073F32]/10 text-xs space-y-1 shrink-0">
            <p className="font-bold text-[#073F32]">{batch?.name}</p>
            <p className="text-[#4B5E58]">{batch?.schedule}</p>
            <p className="text-[#FF7058] font-semibold">
              {batch?.room} • Lead: {batchTeacher?.name}
            </p>
          </div>
        </div>

        {/* Subject Breakdown */}
        <div className="space-y-3 pt-2 border-t border-[#073F32]/10">
          <h3 className="text-sm font-extrabold text-[#073F32]">
            Subjects Overview
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {course.subjects.map((sub) => {
              const subSessions = sessions.filter(
                (s) => s.subject.toLowerCase() === sub.toLowerCase()
              );
              const subResults = results.filter(
                (r) => r.subject.toLowerCase() === sub.toLowerCase()
              );
              const subMats = materials.filter(
                (m) => m.subject.toLowerCase() === sub.toLowerCase()
              );
              const latestRes = subResults[0];

              return (
                <Card key={sub} variant="cream" className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#073F32]">
                      <BookOpen className="h-4 w-4 text-[#FF7058]" />
                      {sub}
                    </span>
                    {latestRes && (
                      <Badge tone="gold">
                        {latestRes.marksObtained}/{latestRes.maxMarks}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1 text-xs text-[#4B5E58]">
                    <p className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#073F32]" />
                      {batchTeacher?.name ?? "Department Faculty"}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#073F32]" />
                      {subSessions.length} scheduled sessions
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-[#073F32]" />
                      {subMats.length} published resources
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
