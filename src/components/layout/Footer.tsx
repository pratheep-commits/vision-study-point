import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CENTRE_CONTACT } from "@/data/demoData";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-[#073F32] text-[#F7F1E6] pt-16 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-white/12">
          {/* Brand column */}
          <div className="space-y-4">
            <BrandLogo variant="light" showTagline size="md" />
            <p className="text-sm leading-relaxed text-[#F7F1E6]/75 max-w-xs">
              A premier Indian tuition centre blending personalized mentorship,
              structured practice, and modern progress analytics for Classes 8–12,
              JEE, and NEET.
            </p>
          </div>

          {/* Explore column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E8B75B] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F1E6]/80">
              {[
                { label: "About Institution", id: "about" },
                { label: "Courses Offered", id: "courses" },
                { label: "Our Faculty", id: "faculty" },
                { label: "Student Achievements", id: "achievements" },
                { label: "Contact & Admissions", id: "contact" },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.id)}
                    className="hover:text-[#FF7058] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E8B75B] mb-4">
              ERP Portals
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F1E6]/80">
              <li>
                <Link to="/login?role=student" className="hover:text-[#FF7058] transition-colors">
                  Student Portal Login
                </Link>
              </li>
              <li>
                <Link to="/login?role=staff" className="hover:text-[#FF7058] transition-colors">
                  Faculty / Staff Login
                </Link>
              </li>
              <li>
                <Link to="/login?role=admin" className="hover:text-[#FF7058] transition-colors">
                  Centre Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E8B75B] mb-4">
              Campus Desk
            </h3>
            <ul className="space-y-3 text-sm text-[#F7F1E6]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#FF7058] shrink-0 mt-0.5" />
                <span>
                  {CENTRE_CONTACT.addressLine1}, {CENTRE_CONTACT.addressLine2}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#E8B75B] shrink-0" />
                <span>{CENTRE_CONTACT.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#FF7058] shrink-0" />
                <span>{CENTRE_CONTACT.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#E8B75B] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">{CENTRE_CONTACT.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7F1E6]/60">
          <p>© {CURRENT_YEAR} Vision Study Point. All rights reserved.</p>
          <p>Interactive Client Presentation Demo — Phase 1 Foundation</p>
        </div>
      </div>
    </footer>
  );
}
