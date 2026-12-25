import { SITE_IMAGES } from "@/config/images";

export type PortalRole = "admin" | "staff" | "student";

export interface DemoUser {
  role: PortalRole;
  name: string;
  title: string;
  email: string;
  password: string;
  portalLabel: string;
  route: string;
  initials: string;
}

export const DEMO_PORTALS: Record<PortalRole, DemoUser> = {
  admin: {
    role: "admin",
    name: "Dr. Raghavendra Rao",
    title: "Centre Director",
    email: "admin@visionstudypoint.in",
    password: "Vision@2026",
    portalLabel: "Admin Portal",
    route: "/admin",
    initials: "RR",
  },
  staff: {
    role: "staff",
    name: "Mr. Arjun Mehta",
    title: "Senior Mathematics Faculty",
    email: "staff@visionstudypoint.in",
    password: "Vision@2026",
    portalLabel: "Staff Portal",
    route: "/staff",
    initials: "AM",
  },
  student: {
    role: "student",
    name: "Pratheep G.",
    title: "Class 12 — JEE Integrated Batch",
    email: "student@visionstudypoint.in",
    password: "Vision@2026",
    portalLabel: "Student Portal",
    route: "/student",
    initials: "PG",
  },
};

export const HERO_STATS = [
  {
    value: "1000+",
    label: "Students Trained",
    accent: "forest" as const,
  },
  {
    value: "95%",
    label: "Success Rate",
    accent: "coral" as const,
  },
  {
    value: "10+",
    label: "Years of Excellence",
    accent: "gold" as const,
  },
];

export type CourseCategory = "All" | "Competitive" | "Board & Foundation" | "Commerce";

export interface CourseItem {
  id: string;
  title: string;
  category: Exclude<CourseCategory, "All">;
  grade: string;
  duration: string;
  batchSize: string;
  schedule: string;
  description: string;
  highlights: string[];
  accent: "forest" | "coral" | "gold";
}

export const COURSES_DATA: CourseItem[] = [
  {
    id: "jee-apex",
    title: "JEE Main & Advanced",
    category: "Competitive",
    grade: "Class 11 & 12",
    duration: "2 Years / 1 Year",
    batchSize: "Max 28 Students",
    schedule: "Morning & Evening Batches",
    description:
      "Concept-first mastery in Physics, Chemistry, and Mathematics with weekly NTA-pattern mock tests and rank-booster clinics.",
    highlights: ["Daily Practice Sheets", "1-on-1 Doubt Clinics", "All-India Test Series"],
    accent: "forest",
  },
  {
    id: "neet-med",
    title: "NEET UG Medical",
    category: "Competitive",
    grade: "Class 11, 12 & Repeaters",
    duration: "1–2 Years",
    batchSize: "Max 30 Students",
    schedule: "Morning & Afternoon",
    description:
      "Line-by-line NCERT mastery paired with high-yield assertion-reasoning drills for Biology, Physics, and Chemistry.",
    highlights: ["NCERT Line Mastery", "OMR Mock Drills", "Clinical Mentorship"],
    accent: "coral",
  },
  {
    id: "cbse-icse-senior",
    title: "Class 11–12 Science & Maths",
    category: "Board & Foundation",
    grade: "CBSE / ISC / State",
    duration: "Academic Year",
    batchSize: "Max 25 Students",
    schedule: "After School Hours",
    description:
      "Structured board exam preparation focused on derivation clarity, numerical speed, and full-syllabus sample paper evaluations.",
    highlights: ["Board Paper Reviews", "Lab & Practical Prep", "Parent Progress Reports"],
    accent: "gold",
  },
  {
    id: "foundation-8-10",
    title: "Foundation & Olympiad Track",
    category: "Board & Foundation",
    grade: "Class 8, 9 & 10",
    duration: "Academic Year",
    batchSize: "Max 24 Students",
    schedule: "Evening & Weekend",
    description:
      "Build unshakeable fundamentals in Mathematics and Science early while preparing for NTSE, Olympiads, and board excellence.",
    highlights: ["Visual Concept Labs", "Olympiad Problem Sets", "Monthly PTMs"],
    accent: "forest",
  },
  {
    id: "commerce-ca",
    title: "Commerce, Accounts & Economics",
    category: "Commerce",
    grade: "Class 11 & 12 + CUET",
    duration: "Academic Year",
    batchSize: "Max 25 Students",
    schedule: "Evening Batches",
    description:
      "Practical mastery of Accountancy, Business Studies, Economics, and Applied Maths with CUET domain test readiness.",
    highlights: ["Case-Study Workshops", "Balance Sheet Drills", "CUET Mock Tests"],
    accent: "coral",
  },
  {
    id: "crash-booster",
    title: "90-Day Board & Rank Booster",
    category: "Competitive",
    grade: "Class 10 & 12",
    duration: "3 Months Intensive",
    batchSize: "Max 20 Students",
    schedule: "Flexible Slots",
    description:
      "High-impact revision sprint covering past 10 years' papers, error-log analysis, and timed exam temperament training.",
    highlights: ["PYQ Mastery", "Time-Management Audits", "Rapid Revision Notes"],
    accent: "gold",
  },
];

export const WHY_CHOOSE_US = [
  {
    title: "Small, Focused Batches",
    description:
      "Capped at 24–30 students per classroom so every learner is known by name, strengths, and learning pace.",
    tone: "forest" as const,
  },
  {
    title: "Weekly Analytics & Feedback",
    description:
      "Every Sunday test generates topic-wise accuracy insights shared directly with students and parents.",
    tone: "coral" as const,
  },
  {
    title: "Dedicated Doubt Clinics",
    description:
      "Daily post-class faculty hours ensure no concept gap carries forward into the next chapter.",
    tone: "gold" as const,
  },
  {
    title: "Curated Study Modules",
    description:
      "In-house printed workbooks graded from foundational NCERT drills to Olympiad & JEE Advanced levels.",
    tone: "forest" as const,
  },
  {
    title: "Parent-Teacher Partnership",
    description:
      "Transparent attendance alerts, fee clarity, and monthly 1-on-1 academic review meetings.",
    tone: "coral" as const,
  },
  {
    title: "Calm, Modern Study Campus",
    description:
      "Ergonomic classrooms, quiet self-study reading bays, and a supportive peer community.",
    tone: "gold" as const,
  },
];

export const FACULTY_DATA = [
  {
    name: "Dr. Raghavendra Rao",
    role: "Academic Director & Physics",
    experience: "14+ Years Experience",
    qualification: "Ph.D. Physics, Ex-FIITJEE Senior Faculty",
    image: SITE_IMAGES.faculty.raghav,
  },
  {
    name: "Prof. Arjun Mehta",
    role: "Head of Mathematics",
    experience: "11+ Years Experience",
    qualification: "M.Sc. Mathematics (IIT Roorkee)",
    image: SITE_IMAGES.faculty.arjun,
  },
  {
    name: "Dr. Priya Nair",
    role: "Chemistry & NEET Mentor",
    experience: "10+ Years Experience",
    qualification: "M.Sc., Ph.D. Organic Chemistry",
    image: SITE_IMAGES.faculty.priya,
  },
  {
    name: "Ms. Ananya Sharma",
    role: "Biology & Foundation Lead",
    experience: "9+ Years Experience",
    qualification: "M.Sc. Biotechnology, Gold Medalist",
    image: SITE_IMAGES.faculty.ananya,
  },
];

export const ACHIEVEMENTS_DATA = [
  {
    student: "Aarav Kulkarni",
    score: "99.4 %ile",
    exam: "JEE Main 2026",
    batch: "2-Year Integrated",
  },
  {
    student: "Sneha Iyer",
    score: "685 / 720",
    exam: "NEET UG Merit",
    batch: "Medical Target Batch",
  },
  {
    student: "Rohan Deshmukh",
    score: "98.6%",
    exam: "CBSE Class 12 Boards",
    batch: "Science & Maths",
  },
  {
    student: "Meera Krishnan",
    score: "99.0%",
    exam: "ICSE Class 10 Topper",
    batch: "Foundation Batch",
  },
];

export const TESTIMONIALS_DATA = [
  {
    quote:
      "Vision Study Point transformed my son's confidence in Physics. The weekly test breakdowns helped us see exact improvement areas without any stress.",
    author: "Mrs. Kavitha Sundaram",
    relation: "Parent of Class 12 Student",
  },
  {
    quote:
      "Unlike crowded coaching factories, teachers here actually stay back after class to clear every single doubt until you get it right.",
    author: "Pratheep G.",
    relation: "JEE Integrated Batch",
  },
  {
    quote:
      "The structured revision notes and Sunday OMR drills made NEET feel familiar and calm on exam day. Forever grateful to Dr. Priya and the team.",
    author: "Sneha Iyer",
    relation: "NEET Merit Scholar",
  },
];

export const CENTRE_CONTACT = {
  addressLine1: "2nd Floor, Vidya Arcade, 14th Main Road",
  addressLine2: "Indiranagar, Bengaluru — 560038",
  phone: "+91 98450 12345",
  email: "admissions@visionstudypoint.in",
  hours: "Mon – Sat: 7:00 AM – 8:30 PM | Sun: 9:00 AM – 1:30 PM",
};
