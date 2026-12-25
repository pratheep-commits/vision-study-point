import { useMemo } from "react";
import { useAdminData } from "@/context/AdminDataContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { getFeeSummary } from "@/lib/adminUtils";

/**
 * Derives the active logged-in Student and scopes all courses, batches,
 * timetable sessions, attendance, exams, results, materials, fees, and notifications.
 */
export function useActiveStudent() {
  const { data } = useAdminData();
  const { selectedStudentId } = useDemoAuth();

  return useMemo(() => {
    const activeStudents = data.students.filter((s) => s.status === "Active");
    const student =
      activeStudents.find((s) => s.id === selectedStudentId) ??
      activeStudents[0] ??
      data.students[0];

    const course = data.courses.find((c) => c.id === student?.courseId);
    const batch = data.batches.find((b) => b.id === student?.batchId);
    const batchTeacher = data.staff.find((t) => t.id === batch?.teacherId);

    const sessions = data.sessions.filter(
      (ses) => ses.batchId === student?.batchId
    );

    const attendance = data.attendance.filter(
      (a) => a.studentId === student?.id
    );
    const presentCount = attendance.filter((a) => a.status === "Present").length;
    const lateCount = attendance.filter((a) => a.status === "Late").length;
    const absentCount = attendance.filter((a) => a.status === "Absent").length;
    const attendancePct =
      attendance.length > 0
        ? Math.round(((presentCount + lateCount) / attendance.length) * 100)
        : 100;

    const exams = data.examinations.filter(
      (ex) =>
        ex.batchId === student?.batchId || ex.courseId === student?.courseId
    );

    // Strictly scoped to this student's own results (privacy preserved)
    const results = data.examResults.filter(
      (r) => r.studentId === student?.id
    );

    // Strictly published materials for this student's batch or course
    const materials = data.studyMaterials.filter(
      (m) =>
        m.published &&
        (m.batchId === student?.batchId || m.courseId === student?.courseId)
    );

    const feeRecord = data.feeRecords.find((f) => f.studentId === student?.id);
    const feeSummary = feeRecord
      ? getFeeSummary(feeRecord)
      : { netFee: 0, balance: 0, status: "Paid" as const };

    const payments = data.payments.filter((p) => p.studentId === student?.id);

    // Exclude staff-only notifications
    const notifications = data.notifications.filter(
      (n) =>
        n.audience === "All Students" ||
        n.audience === "All Users" ||
        (n.audience === "Specific Batch" && n.batchId === student?.batchId)
    );

    const profileRequests = (data.profileRequests ?? []).filter(
      (pr) => pr.studentId === student?.id
    );

    return {
      student,
      course,
      batch,
      batchTeacher,
      sessions,
      attendance,
      presentCount,
      lateCount,
      absentCount,
      attendancePct,
      exams,
      results,
      materials,
      feeRecord,
      feeSummary,
      payments,
      notifications,
      profileRequests,
    };
  }, [data, selectedStudentId]);
}
