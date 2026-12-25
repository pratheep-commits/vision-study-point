import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  GraduationCap,
  HeartHandshake,
  LineChart,
  Mail,
  MapPin,
  MessageSquareHeart,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";
import { SmartImage } from "@/components/ui/SmartImage";
import { SITE_IMAGES } from "@/config/images";
import {
  ACHIEVEMENTS_DATA,
  CENTRE_CONTACT,
  COURSES_DATA,
  FACULTY_DATA,
  HERO_STATS,
  TESTIMONIALS_DATA,
  WHY_CHOOSE_US,
  type CourseCategory,
  type CourseItem,
} from "@/data/demoData";
import { cn } from "@/lib/utils";

const CATEGORIES: CourseCategory[] = [
  "All",
  "Competitive",
  "Board & Foundation",
  "Commerce",
];

const WHY_ICONS = [
  Users,
  LineChart,
  MessageSquareHeart,
  BookOpen,
  HeartHandshake,
  Sparkles,
];

export function LandingPage() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>("All");
  const [introModalOpen, setIntroModalOpen] = useState(false);
  const [enquiryCourse, setEnquiryCourse] = useState<CourseItem | null>(null);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: "",
    phone: "",
    grade: "Class 11–12 (JEE / NEET)",
    message: "",
  });

  const [modalForm, setModalForm] = useState({
    studentName: "",
    phone: "",
  });

  const filteredCourses =
    selectedCategory === "All"
      ? COURSES_DATA
      : COURSES_DATA.filter((c) => c.category === selectedCategory);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.phone.trim()) return;
    setContactSubmitted(true);
  };

  const handleCourseEnquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!modalForm.studentName.trim() || !modalForm.phone.trim()) return;
    setEnquirySubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F1E6] text-[#172A24]">
      <Navbar />

      {/* ==================== HERO SECTION ==================== */}
      <section
        id="home"
        className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24"
      >
        {/* Subtle Decorative Organic Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#073F32]/6 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#FF7058]/10 blur-3xl"
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Left */}
            <div className="lg:col-span-6 space-y-7">
              <FadeIn delay={0.05}>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#073F32]">
                  <span className="h-2 w-2 rounded-full bg-[#FF7058]" />
                  Learn • Practice • Excel
                </span>
              </FadeIn>

              <FadeIn delay={0.12}>
                <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight text-[#073F32] leading-[1.08]">
                  Your Success.
                  <br />
                  Our{" "}
                  <span className="relative inline-block text-[#FF7058]">
                    Vision.
                    <svg
                      viewBox="0 0 210 18"
                      fill="none"
                      className="absolute -bottom-2 left-0 w-full h-3.5"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 13C48 4 134 2 206 10"
                        stroke="#FF7058"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>
              </FadeIn>

              <FadeIn delay={0.18}>
                <p className="text-base sm:text-lg leading-relaxed text-[#4B5E58] max-w-xl">
                  A premier tuition centre dedicated to building bright futures
                  through quality education, small-batch mentorship, and
                  personalized guidance for Classes 8–12, JEE & NEET.
                </p>
              </FadeIn>

              <FadeIn delay={0.24}>
                <div className="flex flex-wrap items-center gap-4">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() =>
                      document
                        .getElementById("courses")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    Explore Courses
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="cream"
                    size="lg"
                    onClick={() => setIntroModalOpen(true)}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#073F32] text-white">
                      <Play className="h-3 w-3 fill-current ml-0.5" />
                    </span>
                    Watch Intro
                  </Button>
                </div>
              </FadeIn>

              {/* Floating Achievement Statistics */}
              <FadeIn delay={0.3}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3">
                  {HERO_STATS.map((stat, idx) => {
                    const Icon =
                      idx === 0 ? GraduationCap : idx === 1 ? Trophy : Star;
                    const iconBg =
                      stat.accent === "forest"
                        ? "bg-[#073F32]/10 text-[#073F32]"
                        : stat.accent === "coral"
                        ? "bg-[#FF7058]/15 text-[#FF7058]"
                        : "bg-[#E8B75B]/25 text-[#9B690C]";

                    return (
                      <div
                        key={stat.label}
                        className="flex items-center gap-3 rounded-2xl bg-white/85 backdrop-blur-md px-4 py-3 border border-[#073F32]/8 shadow-sm"
                      >
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                            iconBg
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-lg font-extrabold text-[#073F32] leading-none">
                            {stat.value}
                          </p>
                          <p className="text-xs font-medium text-[#4B5E58] mt-1">
                            {stat.label}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </FadeIn>
            </div>

            {/* Hero Right */}
            <div className="lg:col-span-6 relative">
              <FadeIn direction="left" delay={0.18}>
                <div className="relative">
                  {/* Decorative Coral & Gold backing shapes */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-4 -right-4 h-full w-full rounded-[2.5rem] bg-[#FF7058]/18"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -top-4 -left-4 h-28 w-28 rounded-3xl bg-[#E8B75B]/35"
                  />

                  <div className="relative overflow-hidden rounded-[2.25rem] border-4 border-white shadow-[0_24px_60px_rgba(7,63,50,0.18)]">
                    <SmartImage
                      image={SITE_IMAGES.heroCampus}
                      className="h-[380px] sm:h-[460px] w-full"
                      showPlaceholderBadge
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#073F32]/75 via-transparent to-transparent" />

                    {/* Expressive Overlay */}
                    <div className="absolute bottom-6 right-6 text-right">
                      <p
                        className="text-3xl sm:text-4xl text-white drop-shadow-md leading-tight"
                        style={{ fontFamily: "var(--font-script)" }}
                      >
                        Dream Bigger
                        <br />
                        <span className="text-[#E8B75B]">Achieve More</span>
                      </p>
                    </div>
                  </div>

                  {/* Floating Glass Card */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                    className="hidden sm:flex glass-surface absolute -top-5 right-6 items-center gap-3 rounded-2xl px-4 py-3 shadow-lg"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#073F32] text-[#E8B75B]">
                      <CalendarCheck className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#073F32]">
                        2026–27 Admissions Open
                      </p>
                      <p className="text-[11px] font-medium text-[#4B5E58]">
                        Limited 25 seats per batch
                      </p>
                    </div>
                  </motion.div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== ABOUT SECTION ==================== */}
      <section id="about" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <FadeIn direction="right" className="lg:col-span-5 relative">
              <div className="relative overflow-hidden rounded-[2rem] shadow-xl">
                <SmartImage
                  image={SITE_IMAGES.aboutClassroom}
                  className="h-[340px] sm:h-[400px] w-full"
                  showPlaceholderBadge
                />
              </div>
              <div className="absolute -bottom-5 right-5 rounded-2xl bg-[#E8B75B] px-5 py-3.5 text-[#073F32] shadow-lg">
                <p className="text-2xl font-extrabold leading-none">98%</p>
                <p className="text-xs font-bold mt-1">Parent Satisfaction</p>
              </div>
            </FadeIn>

            <FadeIn className="lg:col-span-7 space-y-6">
              <Badge tone="coral">About Vision Study Point</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#073F32] leading-tight">
                Where Structured Learning Meets Personal Care
              </h2>
              <p className="text-base leading-relaxed text-[#4B5E58]">
                Founded with a mission to replace rote memorization with deep
                conceptual mastery, Vision Study Point has guided over a
                thousand students toward top board results and competitive
                medical & engineering ranks.
              </p>

              <div className="grid gap-4 sm:grid-cols-3 pt-2">
                {[
                  {
                    title: "Concept Clarity",
                    desc: "Visual derivations and real-world intuition before formulas.",
                  },
                  {
                    title: "Exam Temperament",
                    desc: "Weekly timed tests that eliminate exam-day anxiety.",
                  },
                  {
                    title: "Parent Visibility",
                    desc: "Transparent attendance, marks, and mentorship notes.",
                  },
                ].map((pillar) => (
                  <div
                    key={pillar.title}
                    className="rounded-2xl bg-[#F7F1E6] p-4 border border-[#073F32]/8"
                  >
                    <CheckCircle2 className="h-5 w-5 text-[#FF7058] mb-2" />
                    <h3 className="text-sm font-bold text-[#073F32]">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-[#4B5E58] mt-1 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ==================== COURSES OFFERED ==================== */}
      <section id="courses" className="py-20 bg-[#F7F1E6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <FadeIn className="space-y-3 max-w-2xl">
              <Badge tone="forest">Academic Programs</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#073F32]">
                Courses Designed for Every Milestone
              </h2>
              <p className="text-sm sm:text-base text-[#4B5E58]">
                Carefully paced batches tailored to school boards, Olympiads,
                and national competitive entrances.
              </p>
            </FadeIn>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    selectedCategory === category
                      ? "bg-[#073F32] text-white shadow-sm"
                      : "bg-white text-[#4B5E58] hover:text-[#073F32] border border-[#073F32]/10"
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <StaggerItem key={course.id}>
                <Card hoverable className="h-full p-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        tone={
                          course.accent === "coral"
                            ? "coral"
                            : course.accent === "gold"
                            ? "gold"
                            : "forest"
                        }
                      >
                        {course.category}
                      </Badge>
                      <span className="text-xs font-semibold text-[#4B5E58]">
                        {course.grade}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-[#073F32]">
                      {course.title}
                    </h3>
                    <p className="text-sm text-[#4B5E58] leading-relaxed">
                      {course.description}
                    </p>

                    <div className="flex flex-wrap gap-3 text-xs font-medium text-[#172A24] pt-1">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F1E6] px-3 py-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#FF7058]" />
                        {course.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F1E6] px-3 py-1.5">
                        <Users className="h-3.5 w-3.5 text-[#073F32]" />
                        {course.batchSize}
                      </span>
                    </div>

                    <ul className="space-y-1.5 pt-2 border-t border-[#073F32]/8">
                      {course.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs font-medium text-[#4B5E58]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#073F32] shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6">
                    <Button
                      variant="outline"
                      size="md"
                      className="w-full"
                      onClick={() => {
                        setEnquiryCourse(course);
                        setEnquirySubmitted(false);
                      }}
                    >
                      Enquire for Batch
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ==================== WHY CHOOSE US ==================== */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <FadeIn className="text-center max-w-2xl mx-auto space-y-3">
            <Badge tone="gold">The Vision Advantage</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#073F32]">
              Why Families Trust Vision Study Point
            </h2>
            <p className="text-sm sm:text-base text-[#4B5E58]">
              Every system at our centre is built around student clarity,
              consistent practice, and zero-stress parent communication.
            </p>
          </FadeIn>

          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length];
              const badgeStyle =
                item.tone === "coral"
                  ? "bg-[#FF7058]/14 text-[#FF7058]"
                  : item.tone === "gold"
                  ? "bg-[#E8B75B]/25 text-[#9B690C]"
                  : "bg-[#073F32]/10 text-[#073F32]";

              return (
                <StaggerItem key={item.title}>
                  <Card variant="cream" hoverable className="h-full p-6 space-y-3">
                    <div
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-2xl",
                        badgeStyle
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#073F32]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#4B5E58] leading-relaxed">
                      {item.description}
                    </p>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* ==================== FACULTY INTRODUCTION ==================== */}
      <section id="faculty" className="py-20 bg-[#F7F1E6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-xl">
              <Badge tone="forest">Expert Mentors</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#073F32]">
                Learn from Passionate Educators
              </h2>
            </div>
            <p className="text-sm text-[#4B5E58] max-w-md">
              Our permanent faculty members combine deep subject mastery with
              approachable, patient mentoring.
            </p>
          </FadeIn>

          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACULTY_DATA.map((teacher) => (
              <StaggerItem key={teacher.name}>
                <Card hoverable className="overflow-hidden h-full flex flex-col">
                  <SmartImage
                    image={teacher.image}
                    className="h-56 w-full"
                  />
                  <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FF7058]">
                        {teacher.experience}
                      </p>
                      <h3 className="text-lg font-extrabold text-[#073F32] mt-1">
                        {teacher.name}
                      </h3>
                      <p className="text-sm font-semibold text-[#172A24]">
                        {teacher.role}
                      </p>
                    </div>
                    <p className="text-xs text-[#4B5E58] pt-2 border-t border-[#073F32]/8">
                      {teacher.qualification}
                    </p>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ==================== STUDENT ACHIEVEMENTS ==================== */}
      <section
        id="achievements"
        className="py-20 bg-[#073F32] text-white relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-10 h-72 w-72 rounded-full bg-[#FF7058]/15 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 relative">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <Badge tone="white">Hall of Excellence</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                Consistent Results, Year After Year
              </h2>
            </div>
            <Button
              variant="coral"
              size="md"
              onClick={() => navigate("/login?role=student")}
            >
              Explore Student Portal
              <ArrowRight className="h-4 w-4" />
            </Button>
          </FadeIn>

          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ACHIEVEMENTS_DATA.map((item) => (
              <StaggerItem key={item.student}>
                <div className="glass-dark rounded-3xl p-6 space-y-4 h-full">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8B75B]/20 text-[#E8B75B]">
                      <Award className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold text-[#F7F1E6]/70">
                      {item.batch}
                    </span>
                  </div>
                  <div>
                    <p className="text-3xl font-extrabold text-[#E8B75B]">
                      {item.score}
                    </p>
                    <h3 className="text-lg font-bold text-white mt-1">
                      {item.student}
                    </h3>
                    <p className="text-xs font-medium text-[#FF7058] mt-0.5">
                      {item.exam}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ==================== TESTIMONIALS ==================== */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <FadeIn className="text-center max-w-2xl mx-auto space-y-3">
            <Badge tone="coral">Stories of Growth</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#073F32]">
              What Parents & Students Say
            </h2>
          </FadeIn>

          <StaggerContainer className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS_DATA.map((item) => (
              <StaggerItem key={item.author}>
                <Card variant="cream" className="h-full p-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex gap-1 text-[#E8B75B]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm sm:text-base leading-relaxed text-[#172A24]">
                      "{item.quote}"
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#073F32]/10">
                    <p className="text-sm font-bold text-[#073F32]">
                      {item.author}
                    </p>
                    <p className="text-xs text-[#4B5E58]">{item.relation}</p>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ==================== CONTACT & LOCATION ==================== */}
      <section id="contact" className="py-20 bg-[#F7F1E6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card className="overflow-hidden grid lg:grid-cols-12">
            {/* Left Info */}
            <div className="lg:col-span-5 bg-[#073F32] text-[#F7F1E6] p-8 sm:p-10 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <Badge tone="white">Visit Our Centre</Badge>
                <h2 className="text-3xl font-extrabold text-white">
                  Book a Free Academic Counselling Session
                </h2>
                <p className="text-sm text-[#F7F1E6]/80 leading-relaxed">
                  Meet our academic director, tour the classrooms, and get a
                  personalized study roadmap for your child.
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#FF7058] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">
                      {CENTRE_CONTACT.addressLine1}
                    </p>
                    <p className="text-[#F7F1E6]/75">
                      {CENTRE_CONTACT.addressLine2}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[#E8B75B] shrink-0" />
                  <span>{CENTRE_CONTACT.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-[#FF7058] shrink-0" />
                  <span>{CENTRE_CONTACT.email}</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Form */}
            <div className="lg:col-span-7 p-8 sm:p-10 bg-white">
              {contactSubmitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#073F32]/10 text-[#073F32]">
                    <CheckCircle2 className="h-8 w-8 text-[#FF7058]" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#073F32]">
                    Thank You, {contactForm.name}!
                  </h3>
                  <p className="text-sm text-[#4B5E58] max-w-md">
                    Your enquiry for <strong>{contactForm.grade}</strong> has
                    been recorded in this interactive demo. Our academic
                    counsellor will reach out on{" "}
                    <strong>{contactForm.phone}</strong>.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setContactSubmitted(false);
                      setContactForm({
                        name: "",
                        phone: "",
                        grade: "Class 11–12 (JEE / NEET)",
                        message: "",
                      });
                    }}
                  >
                    Submit Another Enquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-5">
                  <h3 className="text-xl font-extrabold text-[#073F32]">
                    Request a Callback
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Student / Parent Name"
                      placeholder="e.g. Ananya Rao"
                      required
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, name: e.target.value })
                      }
                    />
                    <Input
                      label="Phone Number"
                      placeholder="+91 98XXX XXXXX"
                      required
                      value={contactForm.phone}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, phone: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-grade"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]"
                    >
                      Target Program
                    </label>
                    <select
                      id="contact-grade"
                      value={contactForm.grade}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, grade: e.target.value })
                      }
                      className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm text-[#172A24] focus:outline-none focus:border-[#073F32] focus:ring-4 focus:ring-[#073F32]/10"
                    >
                      <option>Class 8–10 Foundation</option>
                      <option>Class 11–12 (JEE / NEET)</option>
                      <option>Class 11–12 CBSE / ISC Boards</option>
                      <option>Commerce & CUET</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-msg"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]"
                    >
                      Questions or Preferred Timing
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={3}
                      placeholder="Tell us about the student's current class or subjects..."
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          message: e.target.value,
                        })
                      }
                      className="w-full rounded-2xl bg-white border border-[#073F32]/14 p-4 text-sm text-[#172A24] placeholder:text-[#4B5E58]/60 focus:outline-none focus:border-[#073F32] focus:ring-4 focus:ring-[#073F32]/10"
                    />
                  </div>
                  <Button type="submit" variant="coral" size="lg" className="w-full sm:w-auto">
                    Request Free Counselling
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
              )}
            </div>
          </Card>
        </div>
      </section>

      <Footer />

      {/* ==================== WATCH INTRO MODAL ==================== */}
      <AnimatePresence>
        {introModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#172A24]/60 backdrop-blur-sm p-4"
            onClick={() => setIntroModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl bg-[#F7F1E6] p-6 sm:p-8 shadow-2xl border border-white space-y-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Badge tone="coral">Inside Vision Study Point</Badge>
                  <h3 className="text-2xl font-extrabold text-[#073F32] mt-2">
                    Learn Today. Lead Tomorrow.
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIntroModalOpen(false)}
                  className="rounded-full bg-white p-2 text-[#073F32] hover:bg-[#EDE3D2] cursor-pointer"
                  aria-label="Close intro modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#073F32] p-6 text-white space-y-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6 text-[#E8B75B]" />
                  <p className="font-bold text-lg">
                    How Our Hybrid ERP + Classroom Model Works
                  </p>
                </div>
                <ul className="space-y-2.5 text-sm text-[#F7F1E6]/85">
                  <li>1. Small 25-student batches with dedicated subject mentors.</li>
                  <li>2. Weekly OMR & CBT mock tests with instant topic-level analytics.</li>
                  <li>3. Unified Admin, Faculty & Student portals for notes, fees, and progress.</li>
                </ul>
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  variant="cream"
                  onClick={() => {
                    setIntroModalOpen(false);
                    document
                      .getElementById("courses")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Browse Courses
                </Button>
                <Button
                  variant="coral"
                  onClick={() => {
                    setIntroModalOpen(false);
                    navigate("/login");
                  }}
                >
                  Try Live ERP Demo
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== COURSE ENQUIRY MODAL ==================== */}
      <AnimatePresence>
        {enquiryCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#172A24]/60 backdrop-blur-sm p-4"
            onClick={() => setEnquiryCourse(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge tone="forest">{enquiryCourse.grade}</Badge>
                  <h3 className="text-xl font-extrabold text-[#073F32] mt-2">
                    {enquiryCourse.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEnquiryCourse(null)}
                  className="rounded-full bg-[#F7F1E6] p-2 text-[#073F32] cursor-pointer"
                  aria-label="Close course enquiry modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {enquirySubmitted ? (
                <div className="rounded-2xl bg-[#F7F1E6] p-5 text-center space-y-3">
                  <CheckCircle2 className="h-8 w-8 text-[#073F32] mx-auto" />
                  <p className="text-sm font-bold text-[#073F32]">
                    Demo Class Request Saved!
                  </p>
                  <p className="text-xs text-[#4B5E58]">
                    We will contact {modalForm.studentName} at {modalForm.phone}{" "}
                    with batch timings for {enquiryCourse.title}.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setEnquiryCourse(null)}
                  >
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleCourseEnquirySubmit} className="space-y-4">
                  <Input
                    label="Student Name"
                    placeholder="Enter student name"
                    required
                    value={modalForm.studentName}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, studentName: e.target.value })
                    }
                  />
                  <Input
                    label="Parent / Student Phone"
                    placeholder="+91 98XXX XXXXX"
                    required
                    value={modalForm.phone}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, phone: e.target.value })
                    }
                  />
                  <Button type="submit" variant="coral" className="w-full">
                    Book Free Demo Class
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
