export interface EnrollmentPoint {
  month: string;
  current: number;
  previous: number;
}

export interface FeePoint {
  period: string;
  collected: number;
  pending: number;
}

export interface SessionItem {
  id: string;
  subject: string;
  teacher: string;
  batch: string;
  time: string;
  room: string;
  status: "Completed" | "Ongoing" | "Upcoming";
}

export interface ExamItem {
  id: string;
  name: string;
  date: string;
  subject: string;
  batch: string;
  maxMarks: number;
}

export interface ActivityItem {
  id: string;
  type: "admission" | "fee" | "exam" | "staff";
  title: string;
  detail: string;
  time: string;
}

export interface PendingFeeItem {
  id: string;
  studentName: string;
  batch: string;
  amount: number;
  dueDate: string;
  reminded?: boolean;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

export interface StudentRecord {
  id: string;
  name: string;
  batch: string;
  grade: string;
  attendance: string;
  feeStatus: "Paid" | "Pending" | "Partial";
  phone: string;
}

export interface StaffRecord {
  id: string;
  name: string;
  department: string;
  batches: number;
  experience: string;
  status: "Active" | "On Leave";
}

export const ENROLLMENT_DATA_1Y: EnrollmentPoint[] = [
  { month: "Jan", current: 840, previous: 720 },
  { month: "Feb", current: 885, previous: 750 },
  { month: "Mar", current: 930, previous: 790 },
  { month: "Apr", current: 990, previous: 830 },
  { month: "May", current: 1045, previous: 870 },
  { month: "Jun", current: 1090, previous: 910 },
  { month: "Jul", current: 1120, previous: 940 },
  { month: "Aug", current: 1155, previous: 970 },
  { month: "Sep", current: 1180, previous: 1005 },
  { month: "Oct", current: 1205, previous: 1030 },
  { month: "Nov", current: 1228, previous: 1065 },
  { month: "Dec", current: 1250, previous: 1116 },
];

export const FEE_DATA_MONTHLY: FeePoint[] = [
  { period: "Jul", collected: 540000, pending: 85000 },
  { period: "Aug", collected: 610000, pending: 72000 },
  { period: "Sep", collected: 590000, pending: 94000 },
  { period: "Oct", collected: 665000, pending: 68000 },
  { period: "Nov", collected: 690000, pending: 62000 },
  { period: "Dec", collected: 720000, pending: 54000 },
];

export const FEE_DATA_YEARLY: FeePoint[] = [
  { period: "2022", collected: 5200000, pending: 410000 },
  { period: "2023", collected: 6350000, pending: 380000 },
  { period: "2024", collected: 7100000, pending: 295000 },
  { period: "2025", collected: 7850000, pending: 240000 },
  { period: "2026", collected: 8420000, pending: 190000 },
];

export const TODAY_SESSIONS: SessionItem[] = [
  {
    id: "ses-1",
    subject: "Electrostatics & Gauss Law",
    teacher: "Dr. Raghavendra Rao",
    batch: "JEE Apex 12A",
    time: "08:00 AM – 09:30 AM",
    room: "Hall 101",
    status: "Completed",
  },
  {
    id: "ses-2",
    subject: "Organic Reaction Mechanisms",
    teacher: "Dr. Priya Nair",
    batch: "NEET Target 12B",
    time: "10:00 AM – 11:30 AM",
    room: "Hall 104",
    status: "Ongoing",
  },
  {
    id: "ses-3",
    subject: "Differential Calculus",
    teacher: "Prof. Arjun Mehta",
    batch: "CBSE Class 12",
    time: "04:00 PM – 05:30 PM",
    room: "Hall 202",
    status: "Upcoming",
  },
  {
    id: "ses-4",
    subject: "Genetics & Molecular Basis",
    teacher: "Ms. Ananya Sharma",
    batch: "Foundation 10A",
    time: "05:45 PM – 07:00 PM",
    room: "Hall 103",
    status: "Upcoming",
  },
];

export const UPCOMING_EXAMS: ExamItem[] = [
  {
    id: "ex-1",
    name: "JEE Main Mock Test #14",
    date: "27 Dec 2026",
    subject: "Physics, Chem, Maths",
    batch: "JEE Apex 12A",
    maxMarks: 300,
  },
  {
    id: "ex-2",
    name: "NEET Grand NCERT Drill",
    date: "29 Dec 2026",
    subject: "Biology & Chemistry",
    batch: "NEET Target 12B",
    maxMarks: 720,
  },
  {
    id: "ex-3",
    name: "Pre-Board Mathematics II",
    date: "03 Jan 2027",
    subject: "Mathematics",
    batch: "CBSE Class 12",
    maxMarks: 80,
  },
  {
    id: "ex-4",
    name: "Olympiad Aptitude Screening",
    date: "06 Jan 2027",
    subject: "Science & Reasoning",
    batch: "Foundation 9A & 10A",
    maxMarks: 100,
  },
];

export const RECENT_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    type: "admission",
    title: "New Student Admission",
    detail: "Karthikeya V. enrolled in JEE Apex 11A",
    time: "18 mins ago",
  },
  {
    id: "act-2",
    type: "fee",
    title: "Fee Payment Recorded",
    detail: "₹28,500 received from Sneha Iyer (UPI)",
    time: "1 hour ago",
  },
  {
    id: "act-3",
    type: "exam",
    title: "Examination Scheduled",
    detail: "JEE Main Mock Test #14 published for 27 Dec",
    time: "3 hours ago",
  },
  {
    id: "act-4",
    type: "staff",
    title: "New Staff Member Added",
    detail: "Mr. Siddharth Verma joined Physics Department",
    time: "Yesterday",
  },
];

export const INITIAL_PENDING_FEES: PendingFeeItem[] = [
  {
    id: "pf-1",
    studentName: "Rohan Deshmukh",
    batch: "JEE Apex 12A",
    amount: 18500,
    dueDate: "28 Dec 2026",
  },
  {
    id: "pf-2",
    studentName: "Diya Menon",
    batch: "NEET Target 12B",
    amount: 22000,
    dueDate: "30 Dec 2026",
  },
  {
    id: "pf-3",
    studentName: "Ishaan Kapoor",
    batch: "Commerce + CUET",
    amount: 13500,
    dueDate: "02 Jan 2027",
  },
];

export const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "not-1",
    title: "Fee Milestone Reached",
    message: "December fee collection crossed ₹7,20,000 (93% target).",
    time: "15m ago",
    unread: true,
  },
  {
    id: "not-2",
    title: "Mock Test Paper Uploaded",
    message: "Dr. Priya Nair uploaded NEET Grand Drill paper for review.",
    time: "1h ago",
    unread: true,
  },
  {
    id: "not-3",
    title: "Parent Meeting Reminder",
    message: "Monthly PTM for Foundation 10A is scheduled for Saturday.",
    time: "4h ago",
    unread: false,
  },
];

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: "VSP-2601",
    name: "Pratheep G.",
    batch: "JEE Apex 12A",
    grade: "Class 12",
    attendance: "96%",
    feeStatus: "Paid",
    phone: "+91 98451 22310",
  },
  {
    id: "VSP-2602",
    name: "Sneha Iyer",
    batch: "NEET Target 12B",
    grade: "Class 12",
    attendance: "98%",
    feeStatus: "Paid",
    phone: "+91 98452 44190",
  },
  {
    id: "VSP-2603",
    name: "Rohan Deshmukh",
    batch: "JEE Apex 12A",
    grade: "Class 12",
    attendance: "91%",
    feeStatus: "Pending",
    phone: "+91 98453 11820",
  },
  {
    id: "VSP-2604",
    name: "Meera Krishnan",
    batch: "Foundation 10A",
    grade: "Class 10",
    attendance: "95%",
    feeStatus: "Paid",
    phone: "+91 98454 67340",
  },
  {
    id: "VSP-2605",
    name: "Diya Menon",
    batch: "NEET Target 12B",
    grade: "Class 12",
    attendance: "89%",
    feeStatus: "Partial",
    phone: "+91 98455 90812",
  },
];

export const INITIAL_STAFF: StaffRecord[] = [
  {
    id: "FAC-101",
    name: "Dr. Raghavendra Rao",
    department: "Physics",
    batches: 4,
    experience: "14 Years",
    status: "Active",
  },
  {
    id: "FAC-102",
    name: "Prof. Arjun Mehta",
    department: "Mathematics",
    batches: 5,
    experience: "11 Years",
    status: "Active",
  },
  {
    id: "FAC-103",
    name: "Dr. Priya Nair",
    department: "Chemistry",
    batches: 4,
    experience: "10 Years",
    status: "Active",
  },
  {
    id: "FAC-104",
    name: "Ms. Ananya Sharma",
    department: "Biology",
    batches: 3,
    experience: "9 Years",
    status: "Active",
  },
];
