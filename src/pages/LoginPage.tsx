import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Crown,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Sparkles,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SITE_IMAGES } from "@/config/images";
import { useAdminData } from "@/context/AdminDataContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { DEMO_PORTALS, type PortalRole } from "@/data/demoData";
import { cn } from "@/lib/utils";

const ROLE_CARDS: {
  role: PortalRole;
  label: string;
  sublabel: string;
  icon: typeof Crown;
  iconBg: string;
  iconColor: string;
  activeBorder: string;
}[] = [
  {
    role: "admin",
    label: "Admin Portal",
    sublabel: "Centre & ERP",
    icon: Crown,
    iconBg: "bg-[#E8B75B]/25",
    iconColor: "text-[#9B690C]",
    activeBorder: "border-[#E8B75B] bg-[#E8B75B]/8",
  },
  {
    role: "staff",
    label: "Staff Portal",
    sublabel: "Faculty & Batches",
    icon: Users,
    iconBg: "bg-[#FF7058]/16",
    iconColor: "text-[#FF7058]",
    activeBorder: "border-[#FF7058] bg-[#FF7058]/6",
  },
  {
    role: "student",
    label: "Student Portal",
    sublabel: "Classes & Tests",
    icon: GraduationCap,
    iconBg: "bg-[#073F32]/12",
    iconColor: "text-[#073F32]",
    activeBorder: "border-[#073F32] bg-[#073F32]/6",
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    loginAsRole,
    selectedStaffId,
    setSelectedStaffId,
    selectedStudentId,
    setSelectedStudentId,
  } = useDemoAuth();
  const { data } = useAdminData();

  const staffOptions = data.staff.filter((s) => s.status === "Active");
  const activeStaffMember =
    staffOptions.find((s) => s.id === selectedStaffId) ?? staffOptions[0];

  const studentOptions = data.students.filter((s) => s.status === "Active");
  const activeStudentMember =
    studentOptions.find((s) => s.id === selectedStudentId) ?? studentOptions[0];

  const initialRole = (searchParams.get("role") as PortalRole) || "student";
  const validInitialRole: PortalRole =
    initialRole in DEMO_PORTALS ? initialRole : "student";

  const [selectedRole, setSelectedRole] = useState<PortalRole>(validInitialRole);
  const [email, setEmail] = useState(DEMO_PORTALS[validInitialRole].email);
  const [password, setPassword] = useState(DEMO_PORTALS[validInitialRole].password);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [error, setError] = useState("");

  const handleRoleSelect = (role: PortalRole) => {
    setSelectedRole(role);
    const portal = DEMO_PORTALS[role];
    setEmail(portal.email);
    setPassword(portal.password);
    setError("");
    setShowForgotHint(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password to continue.");
      return;
    }
    const user = loginAsRole(
      selectedRole,
      email,
      selectedRole === "staff"
        ? activeStaffMember?.id
        : selectedRole === "student"
        ? activeStudentMember?.id
        : undefined
    );
    navigate(user.route);
  };

  const activePortal = DEMO_PORTALS[selectedRole];

  return (
    <div className="min-h-screen bg-[#F7F1E6] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-5xl overflow-hidden rounded-[2.25rem] bg-white shadow-[0_24px_70px_rgba(7,63,50,0.14)] border border-[#073F32]/10 grid lg:grid-cols-12"
      >
        {/* ==================== LEFT BRAND PANEL ==================== */}
        <div className="lg:col-span-5 relative bg-[#073F32] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          {/* Subtle Campus Photo Overlay */}
          <img
            src={SITE_IMAGES.loginCampusBg.url}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#073F32]/95 via-[#073F32]/90 to-[#042920]/95"
          />

          <div className="relative z-10 space-y-8">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#F7F1E6]/80 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Website
            </button>

            <BrandLogo variant="light" showTagline size="lg" />

            <div className="space-y-4 pt-4">
              {[
                {
                  icon: GraduationCap,
                  text: "Quality Education by Expert Faculty",
                },
                {
                  icon: BarChart3,
                  text: "Track Your Progress in Real-Time",
                },
                {
                  icon: Users,
                  text: "A Supportive Learning Community",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.text}
                    className="flex items-center gap-3.5 rounded-2xl bg-white/8 border border-white/10 px-4 py-3 backdrop-blur-xs"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-[#E8B75B]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="text-sm font-medium text-[#F7F1E6]">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-8 border-t border-white/12">
            <p className="text-xs text-[#F7F1E6]/70 leading-relaxed">
              Interactive Client Demo • Select any portal on the right to preview
              role-based navigation.
            </p>
          </div>
        </div>

        {/* ==================== RIGHT LOGIN PANEL ==================== */}
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 bg-[#FCF9F4] flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-7">
            <div className="text-center space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#073F32]">
                Welcome Back!
              </h1>
              <p className="text-sm text-[#4B5E58]">
                Choose your portal to continue
              </p>
            </div>

            {/* 3 Portal Role Cards */}
            <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Select Portal Role">
              {ROLE_CARDS.map((card) => {
                const Icon = card.icon;
                const isSelected = selectedRole === card.role;
                return (
                  <button
                    key={card.role}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleRoleSelect(card.role)}
                    className={cn(
                      "relative flex flex-col items-center justify-center rounded-2xl border-2 p-3.5 text-center transition-all duration-200 cursor-pointer",
                      isSelected
                        ? card.activeBorder
                        : "border-[#073F32]/10 bg-white hover:border-[#073F32]/25"
                    )}
                  >
                    {isSelected && (
                      <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#073F32] text-white shadow-sm">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl mb-2",
                        card.iconBg,
                        card.iconColor
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold text-[#073F32] leading-tight">
                      {card.label}
                    </span>
                    <span className="text-[10px] text-[#4B5E58] mt-0.5 hidden sm:block">
                      {card.sublabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Demo Role Banner */}
            {selectedRole === "staff" && activeStaffMember ? (
              <div className="rounded-2xl bg-[#F7F1E6] px-4 py-3 border border-[#073F32]/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#073F32] font-semibold">
                    <Sparkles className="h-3.5 w-3.5 text-[#FF7058]" />
                    Demo Faculty Identity
                  </span>
                  <span className="text-[#4B5E58] font-medium">
                    {activeStaffMember.department}
                  </span>
                </div>
                <select
                  aria-label="Select demo staff member"
                  value={activeStaffMember.id}
                  onChange={(e) => {
                    const chosen = staffOptions.find(
                      (s) => s.id === e.target.value
                    );
                    if (chosen) {
                      setSelectedStaffId(chosen.id);
                      setEmail(chosen.email);
                    }
                  }}
                  className="h-9 w-full rounded-xl bg-white border border-[#073F32]/14 px-3 text-xs font-bold text-[#073F32]"
                >
                  {staffOptions.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} — {st.designation}
                    </option>
                  ))}
                </select>
              </div>
            ) : selectedRole === "student" && activeStudentMember ? (
              <div className="rounded-2xl bg-[#F7F1E6] px-4 py-3 border border-[#073F32]/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#073F32] font-semibold">
                    <Sparkles className="h-3.5 w-3.5 text-[#FF7058]" />
                    Demo Student Identity
                  </span>
                  <span className="text-[#4B5E58] font-medium">
                    {activeStudentMember.grade}
                  </span>
                </div>
                <select
                  aria-label="Select demo student"
                  value={activeStudentMember.id}
                  onChange={(e) => {
                    const chosen = studentOptions.find(
                      (s) => s.id === e.target.value
                    );
                    if (chosen) {
                      setSelectedStudentId(chosen.id);
                      setEmail(chosen.email || `${chosen.id.toLowerCase()}@student.vsp.in`);
                    }
                  }}
                  className="h-9 w-full rounded-xl bg-white border border-[#073F32]/14 px-3 text-xs font-bold text-[#073F32]"
                >
                  {studentOptions.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.id})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F7F1E6] px-4 py-2.5 border border-[#073F32]/10 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#073F32] font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-[#FF7058]" />
                  Demo: {activePortal.name}
                </span>
                <span className="text-[#4B5E58] font-medium">
                  {activePortal.title}
                </span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                label="Email Address"
                placeholder="name@visionstudypoint.in"
                leftIcon={<Mail className="h-4 w-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Input
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Enter password"
                leftIcon={<Lock className="h-4 w-4" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="p-1.5 text-[#4B5E58] hover:text-[#073F32] cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#4B5E58] font-medium select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#073F32]/25 accent-[#073F32] cursor-pointer"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotHint((prev) => !prev)}
                  className="font-semibold text-[#073F32] hover:text-[#FF7058] transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              {showForgotHint && (
                <div className="rounded-2xl bg-[#E8B75B]/20 border border-[#E8B75B]/40 p-3 text-xs text-[#172A24]">
                  <strong>Demo Credentials ({activePortal.portalLabel}):</strong>{" "}
                  Email <code className="font-semibold">{activePortal.email}</code>{" "}
                  • Password <code className="font-semibold">{activePortal.password}</code>
                </div>
              )}

              {error && (
                <p className="text-xs font-semibold text-[#FF7058]">{error}</p>
              )}

              <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
                Login to {activePortal.portalLabel}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
