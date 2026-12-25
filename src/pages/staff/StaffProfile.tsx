import { useState, type FormEvent } from "react";
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Save,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";

export function StaffProfile() {
  const { staffMember } = useActiveStaff();
  if (!staffMember) return null;
  return <StaffProfileInner key={staffMember.id} />;
}

function StaffProfileInner() {
  const { data, updateStaffSelfProfile } = useAdminData();
  const {
    staffMember,
    assignedBatches,
    assignedStudents,
    assignedSessions,
  } = useActiveStaff();

  const [phone, setPhone] = useState(staffMember?.phone ?? "");
  const [email, setEmail] = useState(staffMember?.email ?? "");
  const [address, setAddress] = useState(staffMember?.address ?? "");
  const [savedBanner, setSavedBanner] = useState(false);

  if (!staffMember) return null;

  const attendanceSubmitted = data.attendance.filter((a) =>
    assignedBatches.some((b) => b.id === a.batchId)
  ).length;
  const marksEntered = data.examResults.filter((r) =>
    staffMember.subjects.includes(r.subject)
  ).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateStaffSelfProfile(staffMember.id, { phone, email, address });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">My Profile</h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          View your academic assignments and update permitted contact details
        </p>
      </div>

      {/* Work Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#073F32]/10 text-[#073F32] flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-[#073F32]">
              {assignedBatches.length}
            </p>
            <p className="text-xs text-[#4B5E58]">Assigned Batches</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#FF7058]/14 text-[#FF7058] flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-[#073F32]">
              {assignedStudents.length}
            </p>
            <p className="text-xs text-[#4B5E58]">Total Students</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#E8B75B]/25 text-[#9B690C] flex items-center justify-center">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-[#073F32]">
              {assignedSessions.length}
            </p>
            <p className="text-xs text-[#4B5E58]">Timetable Sessions</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#073F32]/10 text-[#073F32] flex items-center justify-center">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-[#073F32]">
              {attendanceSubmitted + marksEntered}
            </p>
            <p className="text-xs text-[#4B5E58]">Records Submitted</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Read-only Professional Info */}
        <Card variant="cream" className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-white font-extrabold text-lg"
              style={{ backgroundColor: staffMember.avatarColor }}
            >
              {staffMember.name
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#073F32]">
                {staffMember.name}
              </h2>
              <p className="text-xs font-semibold text-[#FF7058]">
                {staffMember.designation}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs pt-2 border-t border-[#073F32]/10">
            <div className="flex justify-between">
              <span className="text-[#4B5E58]">Staff ID</span>
              <span className="font-bold text-[#073F32]">
                {staffMember.id.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4B5E58]">Department</span>
              <span className="font-bold">{staffMember.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4B5E58]">Joining Date</span>
              <span className="font-bold">{staffMember.joiningDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4B5E58]">DOB & Gender</span>
              <span className="font-bold">
                {staffMember.dob} ({staffMember.gender})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#4B5E58]">Status</span>
              <Badge tone="forest">{staffMember.status}</Badge>
            </div>
          </div>

          <div className="pt-2 space-y-1.5">
            <p className="text-[11px] font-bold uppercase text-[#4B5E58]">
              Assigned Subjects
            </p>
            <div className="flex flex-wrap gap-1.5">
              {staffMember.subjects.map((sub) => (
                <Badge key={sub} tone="gold">
                  {sub}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white p-3 text-[11px] text-[#4B5E58]">
            <Lock className="h-3.5 w-3.5 text-[#073F32] shrink-0" />
            <span>
              Staff ID, Designation, and Batch Assignments are managed by the
              Administrator.
            </span>
          </div>
        </Card>

        {/* Editable Contact Form */}
        <Card className="lg:col-span-7 p-6 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-[#073F32]">
              Update Contact Information
            </h2>
            <p className="text-xs text-[#4B5E58]">
              Changes sync immediately to the shared institutional directory.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Residential Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            {savedBanner && (
              <div className="flex items-center gap-2 rounded-xl bg-[#073F32]/10 p-3 text-xs font-bold text-[#073F32]">
                <CheckCircle2 className="h-4 w-4 text-[#FF7058]" />
                Profile updated successfully!
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" variant="primary">
                <Save className="h-4 w-4" />
                Save Contact Details
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
