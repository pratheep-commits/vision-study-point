import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { INITIAL_ADMIN_DATA } from "@/data/adminSeedData";
import { calculateGrade, findSessionConflict, getFeeSummary } from "@/lib/adminUtils";
import type {
  ActivityItem,
  AdminDataState,
  AdminNotification,
  AttendanceRecord,
  Batch,
  Course,
  Examination,
  ExamResult,
  InstitutionSettings,
  Payment,
  PaymentMethod,
  Session,
  Staff,
  Student,
  StudyMaterial,
} from "@/types/admin";

const STORAGE_KEY = "vsp_admin_data_v1";

function loadInitialState(): AdminDataState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ADMIN_DATA;
    const parsed = JSON.parse(raw) as Partial<AdminDataState>;
    if (
      !parsed ||
      !Array.isArray(parsed.students) ||
      !Array.isArray(parsed.staff) ||
      !Array.isArray(parsed.courses) ||
      !Array.isArray(parsed.batches) ||
      !parsed.settings
    ) {
      return INITIAL_ADMIN_DATA;
    }
    return {
      ...INITIAL_ADMIN_DATA,
      ...parsed,
      settings: { ...INITIAL_ADMIN_DATA.settings, ...parsed.settings },
    };
  } catch {
    return INITIAL_ADMIN_DATA;
  }
}

export interface ToastMessage {
  id: string;
  title: string;
  type: "success" | "error" | "info";
}

interface AdminDataContextValue {
  data: AdminDataState;
  toasts: ToastMessage[];
  pushToast: (title: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: string) => void;

  // Students
  addStudent: (student: Omit<Student, "avatarColor"> & { avatarColor?: string }) => void;
  updateStudent: (student: Student) => void;
  submitStudentProfileRequest: (payload: {
    studentId: string;
    requestedPhone: string;
    requestedEmail: string;
    requestedAddress: string;
    reason: string;
  }) => void;
  approveProfileRequest: (requestId: string) => void;
  dismissProfileRequest: (requestId: string) => void;
  toggleStudentStatus: (id: string) => void;
  deleteStudent: (id: string) => void;

  // Staff
  addStaff: (staff: Omit<Staff, "avatarColor"> & { avatarColor?: string }) => void;
  updateStaff: (staff: Staff) => void;
  updateStaffSelfProfile: (
    staffId: string,
    updates: { phone: string; email: string; address: string }
  ) => void;
  deleteStaff: (id: string) => void;

  // Courses & Batches
  addCourse: (course: Omit<Course, "id">) => void;
  updateCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
  addBatch: (batch: Omit<Batch, "id">) => void;
  updateBatch: (batch: Batch) => void;
  assignStudentToBatch: (studentId: string, batchId: string) => void;

  // Sessions & Timetable
  saveSession: (session: Omit<Session, "id"> & { id?: string }) => string | null;
  updateSessionStatus: (id: string, status: Session["status"]) => void;

  // Attendance
  saveBatchAttendance: (
    date: string,
    batchId: string,
    sessionId: string,
    entries: { studentId: string; status: AttendanceRecord["status"] }[]
  ) => void;

  // Fees & Payments
  recordPayment: (payload: {
    studentId: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    referenceId: string;
    notes: string;
  }) => { error?: string; payment?: Payment };
  updateFeeAdjustment: (
    studentId: string,
    discount: number,
    dueDate: string,
    concessionNote?: string
  ) => void;

  // Examinations & Results
  saveExamination: (exam: Omit<Examination, "id"> & { id?: string }) => void;
  saveExamResult: (payload: {
    examId: string;
    studentId: string;
    subject: string;
    marksObtained: number;
    maxMarks: number;
    remarks: string;
  }) => string | null;

  // Study Materials
  saveMaterial: (mat: Omit<StudyMaterial, "id"> & { id?: string }) => void;
  toggleMaterialPublish: (id: string) => void;
  deleteMaterial: (id: string) => void;

  // Notifications
  createAnnouncement: (payload: Omit<AdminNotification, "id" | "time" | "unread">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;

  // Settings & Reset
  updateSettings: (settings: InstitutionSettings) => void;
  resetDemoData: () => void;
}

const AdminDataContext = createContext<AdminDataContextValue | undefined>(undefined);

const AVATAR_PALETTE = ["#073F32", "#FF7058", "#E8B75B", "#0D5948"];

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminDataState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const pushToast = (title: string, type: ToastMessage["type"] = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const appendActivity = (
    activities: ActivityItem[],
    item: Omit<ActivityItem, "id" | "time">
  ): ActivityItem[] => [
    { ...item, id: `act-${Date.now()}`, time: "Just now" },
    ...activities,
  ];

  // --- STUDENTS ---
  const addStudent: AdminDataContextValue["addStudent"] = (studentInput) => {
    const color =
      studentInput.avatarColor ||
      AVATAR_PALETTE[data.students.length % AVATAR_PALETTE.length];
    const newStudent: Student = { ...studentInput, avatarColor: color };
    const course = data.courses.find((c) => c.id === newStudent.courseId);
    const batch = data.batches.find((b) => b.id === newStudent.batchId);

    setData((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      feeRecords: [
        {
          id: `fee-${Date.now()}`,
          studentId: newStudent.id,
          totalFee: course?.feeAmount ?? 45000,
          discount: 0,
          amountPaid: 0,
          dueDate: "2027-01-15",
        },
        ...prev.feeRecords,
      ],
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: "New Student Admission",
          message: `${newStudent.name} enrolled in ${batch?.name ?? "Batch"}.`,
          category: "Student Admission",
          audience: "Staff",
          time: "Just now",
          unread: true,
        },
        ...prev.notifications,
      ],
      activities: appendActivity(prev.activities, {
        type: "admission",
        title: "New Student Admission",
        detail: `${newStudent.name} enrolled in ${batch?.name ?? newStudent.grade}`,
      }),
    }));
    pushToast(`Enrolled ${newStudent.name} successfully`);
  };

  const updateStudent = (updated: Student) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === updated.id ? updated : s)),
    }));
    pushToast(`Updated ${updated.name}'s profile`);
  };

  const submitStudentProfileRequest: AdminDataContextValue["submitStudentProfileRequest"] = (
    payload
  ) => {
    const student = data.students.find((s) => s.id === payload.studentId);
    setData((prev) => ({
      ...prev,
      profileRequests: [
        {
          id: `preq-${Date.now()}`,
          ...payload,
          status: "Pending Admin Review",
          requestedAt: "2026-12-25",
        },
        ...(prev.profileRequests ?? []),
      ],
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: `Profile Update Request — ${student?.name ?? payload.studentId}`,
          message: `Requested contact info update (${payload.reason || "Student self-request"}). Pending Admin review.`,
          category: "General Announcement",
          audience: "Staff",
          time: "Just now",
          unread: true,
        },
        ...prev.notifications,
      ],
    }));
    pushToast("Profile update request submitted for Admin review");
  };

  const approveProfileRequest = (requestId: string) => {
    const req = (data.profileRequests ?? []).find((r) => r.id === requestId);
    if (!req) return;
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === req.studentId
          ? {
              ...s,
              guardianPhone: req.requestedPhone || s.guardianPhone,
              email: req.requestedEmail || s.email,
              address: req.requestedAddress || s.address,
            }
          : s
      ),
      profileRequests: (prev.profileRequests ?? []).map((r) =>
        r.id === requestId ? { ...r, status: "Approved" } : r
      ),
    }));
    pushToast("Student profile update approved & applied");
  };

  const dismissProfileRequest = (requestId: string) => {
    setData((prev) => ({
      ...prev,
      profileRequests: (prev.profileRequests ?? []).filter(
        (r) => r.id !== requestId
      ),
    }));
    pushToast("Profile request dismissed", "info");
  };

  const toggleStudentStatus = (id: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === id
          ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
          : s
      ),
    }));
    pushToast("Student status updated");
  };

  const deleteStudent = (id: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      feeRecords: prev.feeRecords.filter((f) => f.studentId !== id),
      attendance: prev.attendance.filter((a) => a.studentId !== id),
      examResults: prev.examResults.filter((r) => r.studentId !== id),
    }));
    pushToast("Student record removed", "info");
  };

  // --- STAFF ---
  const addStaff: AdminDataContextValue["addStaff"] = (staffInput) => {
    const color =
      staffInput.avatarColor ||
      AVATAR_PALETTE[data.staff.length % AVATAR_PALETTE.length];
    const newStaff: Staff = { ...staffInput, avatarColor: color };

    setData((prev) => ({
      ...prev,
      staff: [newStaff, ...prev.staff],
      activities: appendActivity(prev.activities, {
        type: "staff",
        title: "New Staff Member Added",
        detail: `${newStaff.name} joined as ${newStaff.designation}`,
      }),
    }));
    pushToast(`Added ${newStaff.name} to staff directory`);
  };

  const updateStaff = (updated: Staff) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((st) => (st.id === updated.id ? updated : st)),
    }));
    pushToast(`Updated ${updated.name}`);
  };

  const updateStaffSelfProfile: AdminDataContextValue["updateStaffSelfProfile"] = (
    staffId,
    updates
  ) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((st) =>
        st.id === staffId
          ? {
              ...st,
              phone: updates.phone.trim() || st.phone,
              email: updates.email.trim() || st.email,
              address: updates.address.trim() || st.address,
            }
          : st
      ),
    }));
    pushToast("Profile details updated");
  };

  const deleteStaff = (id: string) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.filter((st) => st.id !== id),
    }));
    pushToast("Staff record removed", "info");
  };

  // --- COURSES & BATCHES ---
  const addCourse = (course: Omit<Course, "id">) => {
    const created: Course = { ...course, id: `crs-${Date.now()}` };
    setData((prev) => ({ ...prev, courses: [created, ...prev.courses] }));
    pushToast(`Created course "${created.name}"`);
  };

  const updateCourse = (course: Course) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === course.id ? course : c)),
    }));
    pushToast(`Updated course "${course.name}"`);
  };

  const deleteCourse = (id: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
    pushToast("Course deleted", "info");
  };

  const addBatch = (batch: Omit<Batch, "id">) => {
    const created: Batch = { ...batch, id: `bat-${Date.now()}` };
    setData((prev) => ({ ...prev, batches: [created, ...prev.batches] }));
    pushToast(`Created batch "${created.name}"`);
  };

  const updateBatch = (batch: Batch) => {
    setData((prev) => ({
      ...prev,
      batches: prev.batches.map((b) => (b.id === batch.id ? batch : b)),
    }));
    pushToast(`Updated batch "${batch.name}"`);
  };

  const assignStudentToBatch = (studentId: string, batchId: string) => {
    const batch = data.batches.find((b) => b.id === batchId);
    if (!batch) return;
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, batchId, courseId: batch.courseId } : s
      ),
    }));
    pushToast("Updated student batch assignment");
  };

  // --- SESSIONS & TIMETABLE ---
  const saveSession: AdminDataContextValue["saveSession"] = (candidate) => {
    if (candidate.startTime >= candidate.endTime) {
      return "End time must be later than start time.";
    }
    const conflict = findSessionConflict(candidate, data.sessions);
    if (conflict) return conflict;

    if (candidate.id) {
      const updated = candidate as Session;
      setData((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === updated.id ? updated : s)),
      }));
      pushToast(`Updated session "${updated.title}"`);
    } else {
      const created: Session = { ...candidate, id: `ses-${Date.now()}` };
      setData((prev) => ({ ...prev, sessions: [created, ...prev.sessions] }));
      pushToast(`Scheduled session "${created.title}"`);
    }
    return null;
  };

  const updateSessionStatus = (id: string, status: Session["status"]) => {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === id ? { ...s, status } : s)),
    }));
    pushToast(`Session marked as ${status}`);
  };

  // --- ATTENDANCE ---
  const saveBatchAttendance: AdminDataContextValue["saveBatchAttendance"] = (
    date,
    batchId,
    sessionId,
    entries
  ) => {
    setData((prev) => {
      const filtered = prev.attendance.filter(
        (a) => !(a.date === date && a.batchId === batchId && a.sessionId === sessionId)
      );
      const nextRecords: AttendanceRecord[] = entries.map((e) => ({
        id: `att-${date}-${sessionId}-${e.studentId}`,
        studentId: e.studentId,
        batchId,
        sessionId,
        date,
        status: e.status,
      }));
      return {
        ...prev,
        attendance: [...nextRecords, ...filtered],
      };
    });
    pushToast(`Saved attendance for ${entries.length} students`);
  };

  // --- FEES & PAYMENTS ---
  const recordPayment: AdminDataContextValue["recordPayment"] = (payload) => {
    const record = data.feeRecords.find((f) => f.studentId === payload.studentId);
    const student = data.students.find((s) => s.id === payload.studentId);
    if (!record || !student) {
      return { error: "Student fee record not found." };
    }
    const { balance } = getFeeSummary(record);
    if (payload.amount <= 0) {
      return { error: "Payment amount must be greater than ₹0." };
    }
    if (payload.amount > balance) {
      return {
        error: `Amount exceeds remaining balance of ₹${balance.toLocaleString("en-IN")}.`,
      };
    }

    const payment: Payment = {
      id: `pay-${Date.now()}`,
      receiptNo: `VSP-RCP-${Math.floor(1050 + Math.random() * 8900)}`,
      ...payload,
    };

    setData((prev) => ({
      ...prev,
      feeRecords: prev.feeRecords.map((f) =>
        f.studentId === payload.studentId
          ? { ...f, amountPaid: f.amountPaid + payload.amount }
          : f
      ),
      payments: [payment, ...prev.payments],
      activities: appendActivity(prev.activities, {
        type: "fee",
        title: "Fee Payment Recorded",
        detail: `₹${payload.amount.toLocaleString("en-IN")} received from ${student.name} (${payload.method})`,
      }),
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: "Fee Payment Recorded",
          message: `${student.name} paid ₹${payload.amount.toLocaleString("en-IN")} (${payment.receiptNo}).`,
          category: "Fee Payment",
          audience: "Staff",
          time: "Just now",
          unread: true,
        },
        ...prev.notifications,
      ],
    }));
    pushToast(`Recorded payment ${payment.receiptNo}`);
    return { payment };
  };

  const updateFeeAdjustment: AdminDataContextValue["updateFeeAdjustment"] = (
    studentId,
    discount,
    dueDate,
    concessionNote
  ) => {
    setData((prev) => ({
      ...prev,
      feeRecords: prev.feeRecords.map((f) =>
        f.studentId === studentId
          ? { ...f, discount, dueDate, concessionNote }
          : f
      ),
    }));
    pushToast("Fee concession & due date updated");
  };

  // --- EXAMINATIONS & RESULTS ---
  const saveExamination: AdminDataContextValue["saveExamination"] = (exam) => {
    if (exam.id) {
      const updated = exam as Examination;
      setData((prev) => ({
        ...prev,
        examinations: prev.examinations.map((ex) =>
          ex.id === updated.id ? updated : ex
        ),
      }));
      pushToast(`Updated examination "${updated.name}"`);
    } else {
      const created: Examination = { ...exam, id: `ex-${Date.now()}` };
      setData((prev) => ({
        ...prev,
        examinations: [created, ...prev.examinations],
        activities: appendActivity(prev.activities, {
          type: "exam",
          title: "Examination Scheduled",
          detail: `${created.name} scheduled for ${created.examDate}`,
        }),
      }));
      pushToast(`Scheduled examination "${created.name}"`);
    }
  };

  const saveExamResult: AdminDataContextValue["saveExamResult"] = (payload) => {
    if (payload.marksObtained < 0 || payload.marksObtained > payload.maxMarks) {
      return `Marks obtained must be between 0 and ${payload.maxMarks}.`;
    }
    const pct = (payload.marksObtained / payload.maxMarks) * 100;
    const grade = calculateGrade(pct);

    setData((prev) => {
      const existingIdx = prev.examResults.findIndex(
        (r) =>
          r.examId === payload.examId &&
          r.studentId === payload.studentId &&
          r.subject === payload.subject
      );
      const record: ExamResult = {
        id: existingIdx >= 0 ? prev.examResults[existingIdx].id : `res-${Date.now()}`,
        ...payload,
        grade,
      };
      const nextResults =
        existingIdx >= 0
          ? prev.examResults.map((r, i) => (i === existingIdx ? record : r))
          : [record, ...prev.examResults];
      return { ...prev, examResults: nextResults };
    });
    pushToast("Exam marks saved & grade calculated");
    return null;
  };

  // --- STUDY MATERIALS ---
  const saveMaterial: AdminDataContextValue["saveMaterial"] = (mat) => {
    if (mat.id) {
      const updated = mat as StudyMaterial;
      setData((prev) => ({
        ...prev,
        studyMaterials: prev.studyMaterials.map((m) =>
          m.id === updated.id ? updated : m
        ),
      }));
      pushToast(`Updated "${updated.title}"`);
    } else {
      const created: StudyMaterial = { ...mat, id: `mat-${Date.now()}` };
      setData((prev) => ({
        ...prev,
        studyMaterials: [created, ...prev.studyMaterials],
      }));
      pushToast(`Added "${created.title}"`);
    }
  };

  const toggleMaterialPublish = (id: string) => {
    setData((prev) => ({
      ...prev,
      studyMaterials: prev.studyMaterials.map((m) =>
        m.id === id ? { ...m, published: !m.published } : m
      ),
    }));
    pushToast("Material visibility updated");
  };

  const deleteMaterial = (id: string) => {
    setData((prev) => ({
      ...prev,
      studyMaterials: prev.studyMaterials.filter((m) => m.id !== id),
    }));
    pushToast("Study material removed", "info");
  };

  // --- NOTIFICATIONS ---
  const createAnnouncement: AdminDataContextValue["createAnnouncement"] = (
    payload
  ) => {
    const created: AdminNotification = {
      ...payload,
      id: `not-${Date.now()}`,
      time: "Just now",
      unread: true,
    };
    setData((prev) => ({
      ...prev,
      notifications: [created, ...prev.notifications],
    }));
    pushToast("Announcement published");
  };

  const markNotificationRead = (id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, unread: false } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
    pushToast("All notifications marked as read");
  };

  const deleteNotification = (id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  // --- SETTINGS & RESET ---
  const updateSettings = (settings: InstitutionSettings) => {
    setData((prev) => ({ ...prev, settings }));
    pushToast("Settings saved");
  };

  const resetDemoData = () => {
    setData(INITIAL_ADMIN_DATA);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ADMIN_DATA));
    } catch {
      // Ignore
    }
    pushToast("Demo data restored to initial state", "info");
  };

  return (
    <AdminDataContext.Provider
      value={{
        data,
        toasts,
        pushToast,
        dismissToast,
        addStudent,
        updateStudent,
        submitStudentProfileRequest,
        approveProfileRequest,
        dismissProfileRequest,
        toggleStudentStatus,
        deleteStudent,
        addStaff,
        updateStaff,
        updateStaffSelfProfile,
        deleteStaff,
        addCourse,
        updateCourse,
        deleteCourse,
        addBatch,
        updateBatch,
        assignStudentToBatch,
        saveSession,
        updateSessionStatus,
        saveBatchAttendance,
        recordPayment,
        updateFeeAdjustment,
        saveExamination,
        saveExamResult,
        saveMaterial,
        toggleMaterialPublish,
        deleteMaterial,
        createAnnouncement,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) {
    throw new Error("useAdminData must be used inside AdminDataProvider");
  }
  return ctx;
}
