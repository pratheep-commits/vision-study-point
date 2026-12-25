export type Gender = "Male" | "Female" | "Other";
export type ActiveStatus = "Active" | "Inactive";
export type StaffStatus = "Active" | "On Leave" | "Inactive";
export type FeeStatus = "Paid" | "Partial" | "Pending" | "Overdue";
export type PaymentMethod = "Cash" | "UPI" | "Bank Transfer" | "Card";
export type SessionStatus = "Scheduled" | "Ongoing" | "Completed" | "Cancelled";
export type AttendanceStatus = "Present" | "Absent" | "Late";
export type ExamType =
  | "Unit Test"
  | "Monthly Test"
  | "Mid-Term"
  | "Model Exam"
  | "Final Examination";
export type ExamStatus = "Scheduled" | "Ongoing" | "Completed";
export type MaterialType =
  | "PDF"
  | "Notes"
  | "Assignment"
  | "Worksheet"
  | "Reference Link";
export type NotificationCategory =
  | "Student Admission"
  | "Fee Payment"
  | "Pending Fee Reminder"
  | "Examination"
  | "Timetable Change"
  | "Staff Update"
  | "General Announcement";

export interface Student {
  id: string;
  name: string;
  dob: string;
  gender: Gender;
  guardianName: string;
  guardianPhone: string;
  email: string;
  address: string;
  grade: string;
  courseId: string;
  batchId: string;
  admissionDate: string;
  status: ActiveStatus;
  avatarColor: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: Gender;
  designation: string;
  department: string;
  isTeaching: boolean;
  subjects: string[];
  assignedBatchIds: string[];
  joiningDate: string;
  address: string;
  status: StaffStatus;
  avatarColor: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  description: string;
  grade: string;
  subjects: string[];
  duration: string;
  feeAmount: number;
  status: ActiveStatus;
}

export interface Batch {
  id: string;
  name: string;
  courseId: string;
  grade: string;
  teacherId: string;
  capacity: number;
  schedule: string;
  room: string;
  status: ActiveStatus;
}

export interface Session {
  id: string;
  title: string;
  subject: string;
  courseId: string;
  batchId: string;
  teacherId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  classroom: string;
  status: SessionStatus;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  batchId: string;
  sessionId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

export interface Payment {
  id: string;
  receiptNo: string;
  studentId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  referenceId: string;
  notes: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  totalFee: number;
  discount: number;
  amountPaid: number;
  dueDate: string;
  concessionNote?: string;
}

export interface Examination {
  id: string;
  name: string;
  examType: ExamType;
  courseId: string;
  batchId: string;
  subject: string;
  examDate: string;
  totalMarks: number;
  duration: string;
  status: ExamStatus;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  subject: string;
  marksObtained: number;
  maxMarks: number;
  grade: string;
  remarks: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  courseId: string;
  batchId: string;
  materialType: MaterialType;
  description: string;
  attachmentUrl: string;
  fileName?: string;
  uploadedDate: string;
  published: boolean;
  createdByStaffId?: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  audience: "All Students" | "Specific Batch" | "Staff" | "All Users";
  batchId?: string;
  time: string;
  unread: boolean;
}

export interface ActivityItem {
  id: string;
  type: "admission" | "fee" | "exam" | "staff" | "general";
  title: string;
  detail: string;
  time: string;
}

export interface InstitutionSettings {
  institutionName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  academicYear: string;
  classes: string[];
  subjects: string[];
  passPercentage: number;
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  compactMode: boolean;
}

export interface ProfileUpdateRequest {
  id: string;
  studentId: string;
  requestedPhone: string;
  requestedEmail: string;
  requestedAddress: string;
  reason: string;
  status: "Pending Admin Review" | "Approved";
  requestedAt: string;
}

export interface AdminDataState {
  students: Student[];
  staff: Staff[];
  courses: Course[];
  batches: Batch[];
  sessions: Session[];
  attendance: AttendanceRecord[];
  feeRecords: FeeRecord[];
  payments: Payment[];
  examinations: Examination[];
  examResults: ExamResult[];
  studyMaterials: StudyMaterial[];
  notifications: AdminNotification[];
  activities: ActivityItem[];
  profileRequests?: ProfileUpdateRequest[];
  settings: InstitutionSettings;
}
