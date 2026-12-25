import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Lock, Send } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStudent } from "@/hooks/useActiveStudent";

export function StudentProfile() {
  const { student } = useActiveStudent();
  if (!student) return null;
  return <StudentProfileInner key={student.id} />;
}

function StudentProfileInner() {
  const { submitStudentProfileRequest } = useAdminData();
  const { student, course, batch, batchTeacher, profileRequests } =
    useActiveStudent();

  const [phone, setPhone] = useState(student?.guardianPhone ?? "");
  const [email, setEmail] = useState(student?.email ?? "");
  const [address, setAddress] = useState(student?.address ?? "");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!student) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitStudentProfileRequest({
      studentId: student.id,
      requestedPhone: phone,
      requestedEmail: email,
      requestedAddress: address,
      reason,
    });
    setReason("");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">My Profile</h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          View your academic enrollment details and request contact updates
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Read-only Personal, Guardian & Academic Details */}
        <div className="lg:col-span-5 space-y-5">
          <Card variant="cream" className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-white font-extrabold text-lg"
                style={{ backgroundColor: student.avatarColor }}
              >
                {student.name
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#073F32]">
                  {student.name}
                </h2>
                <p className="text-xs font-semibold text-[#FF7058]">
                  {student.id} • {student.grade}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-[#073F32]/10">
              <div className="flex justify-between">
                <span className="text-[#4B5E58]">Date of Birth</span>
                <span className="font-bold">{student.dob}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5E58]">Gender</span>
                <span className="font-bold">{student.gender}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5E58]">Email</span>
                <span className="font-bold">{student.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5E58]">Address</span>
                <span className="font-bold text-right max-w-[200px]">
                  {student.address}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-3 border-t border-[#073F32]/10">
              <p className="font-bold uppercase text-[#4B5E58]">
                Parent / Guardian
              </p>
              <p className="font-bold text-[#073F32]">{student.guardianName}</p>
              <p className="text-[#4B5E58]">{student.guardianPhone}</p>
            </div>

            <div className="space-y-2 text-xs pt-3 border-t border-[#073F32]/10">
              <p className="font-bold uppercase text-[#4B5E58]">
                Academic Enrollment
              </p>
              <p className="font-bold text-[#073F32]">{course?.name}</p>
              <p className="text-[#172A24]">
                Batch: {batch?.name} • Mentor: {batchTeacher?.name ?? "Faculty"}
              </p>
              <p className="text-[#4B5E58]">
                Admitted: {student.admissionDate}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white p-3 text-[11px] text-[#4B5E58]">
              <Lock className="h-3.5 w-3.5 text-[#073F32] shrink-0" />
              <span>
                Student ID, Course, Batch, and Academic Records are protected and
                managed by Administration.
              </span>
            </div>
          </Card>
        </div>

        {/* Request Profile Update Form */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-6 space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-[#073F32]">
                Request Contact Information Update
              </h2>
              <p className="text-xs text-[#4B5E58]">
                Requests are queued for Admin verification before updating
                official records.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Contact Phone"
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
                required
              />
              <Input
                label="Reason for Update"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Changed residence or phone number"
              />

              {submitted && (
                <div className="flex items-center gap-2 rounded-xl bg-[#073F32]/10 p-3 text-xs font-bold text-[#073F32]">
                  <CheckCircle2 className="h-4 w-4 text-[#FF7058]" />
                  Update request submitted! Awaiting Admin review.
                </div>
              )}

              <div className="flex justify-end">
                <Button type="submit" variant="primary">
                  <Send className="h-4 w-4" />
                  Submit Update Request
                </Button>
              </div>
            </form>
          </Card>

          {profileRequests.length > 0 && (
            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#073F32]">
                Your Submitted Requests
              </h3>
              {profileRequests.map((pr) => (
                <div
                  key={pr.id}
                  className="flex items-center justify-between rounded-xl bg-[#FCF9F4] p-3 text-xs border border-[#073F32]/8"
                >
                  <div>
                    <p className="font-bold text-[#073F32]">
                      {pr.requestedEmail} • {pr.requestedPhone}
                    </p>
                    <p className="text-[#4B5E58]">
                      Requested on {pr.requestedAt}
                    </p>
                  </div>
                  <Badge tone="gold">
                    <Clock className="h-3 w-3" />
                    {pr.status}
                  </Badge>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
