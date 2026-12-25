import { useState, type FormEvent } from "react";
import { RotateCcw, Save, ShieldCheck } from "lucide-react";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";

export function SettingsModule() {
  const { data, updateSettings, resetDemoData } = useAdminData();
  const [form, setForm] = useState(data.settings);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          Institution & System Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          Configure institution details, academic rules, and demo persistence
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* General Settings */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#073F32]">
                General Institution Details
              </h2>
              <BrandLogo size="sm" />
            </div>
            <Input
              label="Institution Name"
              value={form.institutionName}
              onChange={(e) =>
                setForm({ ...form, institutionName: e.target.value })
              }
            />
            <Input
              label="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <Input
                label="Official Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <Input
              label="Campus Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </Card>

          {/* Academic & Profile Settings */}
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Academic & Admin Profile
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Academic Year"
                value={form.academicYear}
                onChange={(e) =>
                  setForm({ ...form, academicYear: e.target.value })
                }
              />
              <Input
                label="Pass Threshold (%)"
                type="number"
                value={String(form.passPercentage)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    passPercentage: Math.min(
                      100,
                      Math.max(1, Number(e.target.value) || 40)
                    ),
                  })
                }
              />
              <Input
                label="Administrator Name"
                value={form.adminName}
                onChange={(e) =>
                  setForm({ ...form, adminName: e.target.value })
                }
              />
              <Input
                label="Admin Email"
                value={form.adminEmail}
                onChange={(e) =>
                  setForm({ ...form, adminEmail: e.target.value })
                }
              />
            </div>

            {/* Locked Brand Palette */}
            <div className="rounded-2xl bg-[#FCF9F4] p-4 border border-[#073F32]/8 space-y-2">
              <p className="text-xs font-bold text-[#073F32]">
                Locked Brand Identity Palette
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { name: "Deep Forest", hex: "#073F32" },
                  { name: "Coral", hex: "#FF7058" },
                  { name: "Warm Cream", hex: "#F7F1E6" },
                  { name: "Golden Accent", hex: "#E8B75B" },
                ].map((c) => (
                  <span
                    key={c.hex}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold border border-[#073F32]/10"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary">
                <Save className="h-4 w-4" />
                Save Settings
              </Button>
            </div>
          </Card>
        </div>
      </form>

      {/* Demo Data & About */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="cream" className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#073F32]">
              Demo Data Persistence
            </h2>
            <Badge tone="coral">localStorage Active</Badge>
          </div>
          <p className="text-xs text-[#4B5E58] leading-relaxed">
            All students, staff, batches, sessions, attendance, fee payments,
            and exam results are persisted locally in your browser. Use Reset
            Demo Data to restore the original client presentation dataset.
          </p>
          <Button
            variant="coral"
            size="sm"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </Button>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#073F32]">
            <ShieldCheck className="h-5 w-5 text-[#FF7058]" />
            <h2 className="text-base font-extrabold">About Platform</h2>
          </div>
          <p className="text-sm font-bold text-[#073F32]">
            {data.settings.institutionName} — {data.settings.tagline}
          </p>
          <p className="text-xs text-[#4B5E58]">
            Frontend Client Presentation Demo • Version 2.0 (All Admin Modules
            Integrated)
          </p>
        </Card>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
        }}
        title="Reset All Demo Data?"
        description="This will erase any students, payments, attendance, or settings you edited in this browser and restore the initial Vision Study Point demo dataset."
        confirmLabel="Restore Initial Data"
      />
    </div>
  );
}
