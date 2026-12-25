import { useMemo } from "react";
import { useAdminData } from "@/context/AdminDataContext";
import { useDemoAuth } from "@/context/DemoAuthContext";

/**
 * Derives the active logged-in Staff member and all of their scoped
 * batches, students, sessions, exams, materials, and notifications.
 */
export function useActiveStaff() {
  const { data } = useAdminData();
  const { selectedStaffId } = useDemoAuth();

  return useMemo(() => {
    const staffMember =
      data.staff.find((s) => s.id === selectedStaffId) ??
      data.staff.find((s) => s.isTeaching) ??
      data.staff[0];

    const assignedBatches = data.batches.filter(
      (b) =>
        staffMember?.assignedBatchIds.includes(b.id) ||
        b.teacherId === staffMember?.id
    );
    const assignedBatchIds = new Set(assignedBatches.map((b) => b.id));

    const assignedStudents = data.students.filter((s) =>
      assignedBatchIds.has(s.batchId)
    );

    const assignedSessions = data.sessions.filter(
      (ses) => ses.teacherId === staffMember?.id
    );

    const assignedExams = data.examinations.filter(
      (ex) =>
        assignedBatchIds.has(ex.batchId) &&
        (staffMember?.subjects.length === 0 ||
          staffMember?.subjects.includes(ex.subject))
    );

    const assignedMaterials = data.studyMaterials.filter(
      (m) =>
        assignedBatchIds.has(m.batchId) ||
        m.createdByStaffId === staffMember?.id
    );

    const staffNotifications = data.notifications.filter(
      (n) =>
        n.audience === "Staff" ||
        n.audience === "All Users" ||
        (n.audience === "Specific Batch" &&
          n.batchId &&
          assignedBatchIds.has(n.batchId))
    );

    return {
      staffMember,
      assignedBatches,
      assignedBatchIds,
      assignedStudents,
      assignedSessions,
      assignedExams,
      assignedMaterials,
      staffNotifications,
    };
  }, [data, selectedStaffId]);
}
