import { useMemo, useState, type FormEvent } from "react";
import {
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Lock,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStaff } from "@/hooks/useActiveStaff";
import type { MaterialType, StudyMaterial } from "@/types/admin";

const MATERIAL_TYPES: MaterialType[] = [
  "PDF",
  "Notes",
  "Assignment",
  "Worksheet",
  "Reference Link",
];

export function StaffStudyMaterials() {
  const { saveMaterial, toggleMaterialPublish, deleteMaterial } =
    useAdminData();
  const { staffMember, assignedBatches, assignedMaterials } = useActiveStaff();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | MaterialType>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudyMaterial | null>(null);
  const [previewMat, setPreviewMat] = useState<StudyMaterial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudyMaterial | null>(null);

  const [form, setForm] = useState<Omit<StudyMaterial, "id">>({
    title: "",
    subject: staffMember?.subjects[0] ?? "Physics",
    courseId: assignedBatches[0]?.courseId ?? "",
    batchId: assignedBatches[0]?.id ?? "",
    materialType: "PDF",
    description: "",
    attachmentUrl: "",
    fileName: "",
    uploadedDate: "2026-12-25",
    published: true,
    createdByStaffId: staffMember?.id,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignedMaterials.filter((m) => {
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.subject.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (typeFilter !== "All" && m.materialType !== typeFilter) return false;
      return true;
    });
  }, [assignedMaterials, search, typeFilter]);

  const openAdd = () => {
    if (!staffMember) return;
    setEditing(null);
    setForm({
      title: "",
      subject: staffMember.subjects[0] ?? "Physics",
      courseId: assignedBatches[0]?.courseId ?? "",
      batchId: assignedBatches[0]?.id ?? "",
      materialType: "PDF",
      description: "",
      attachmentUrl: "",
      fileName: "",
      uploadedDate: "2026-12-25",
      published: true,
      createdByStaffId: staffMember.id,
    });
    setModalOpen(true);
  };

  const openEdit = (m: StudyMaterial) => {
    setEditing(m);
    setForm({ ...m });
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !staffMember) return;
    saveMaterial(
      editing
        ? { ...form, id: editing.id }
        : { ...form, createdByStaffId: staffMember.id }
    );
    setModalOpen(false);
  };

  if (!staffMember) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Study Materials
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Publish notes and worksheets to your assigned batches — syncs with
            Admin Study Materials
          </p>
        </div>
        <Button
          variant="coral"
          size="sm"
          disabled={assignedBatches.length === 0}
          onClick={openAdd}
        >
          <Plus className="h-4 w-4" />
          Upload Material
        </Button>
      </div>

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or subject..."
              className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-10 pr-3 text-xs"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as "All" | MaterialType)
            }
            className="h-10 rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 px-3 text-xs font-semibold"
          >
            <option value="All">All Types</option>
            {MATERIAL_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#4B5E58]">
            No study materials found for your assigned batches.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((mat) => {
              const batch = assignedBatches.find((b) => b.id === mat.batchId);
              const isOwner = mat.createdByStaffId === staffMember.id;

              return (
                <Card
                  key={mat.id}
                  variant="cream"
                  className="p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="forest">{mat.materialType}</Badge>
                      <Badge tone={mat.published ? "gold" : "cream"}>
                        {mat.published ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <h3 className="text-base font-extrabold text-[#073F32]">
                      {mat.title}
                    </h3>
                    <p className="text-xs text-[#4B5E58]">
                      {mat.subject} • {batch?.name ?? "Batch"} •{" "}
                      {mat.uploadedDate}
                    </p>
                    <p className="text-xs text-[#172A24] leading-relaxed">
                      {mat.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#073F32]/10">
                    {isOwner ? (
                      <button
                        type="button"
                        onClick={() => toggleMaterialPublish(mat.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#073F32] hover:text-[#FF7058] cursor-pointer"
                      >
                        {mat.published ? (
                          <>
                            <Lock className="h-3.5 w-3.5" /> Unpublish
                          </>
                        ) : (
                          <>
                            <Globe className="h-3.5 w-3.5" /> Publish
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="text-[11px] font-medium text-[#4B5E58]">
                        Admin / Shared
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewMat(mat)}
                        className="p-1.5 rounded-lg text-[#073F32] hover:bg-white cursor-pointer"
                        title="Preview"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {isOwner && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(mat)}
                            className="p-1.5 rounded-lg text-[#073F32] hover:bg-white cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(mat)}
                            className="p-1.5 rounded-lg text-[#FF7058] hover:bg-white cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Study Material" : "Upload Study Material"}
        subtitle="Browser-local demo storage — no remote server upload."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Type
              </label>
              <select
                value={form.materialType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    materialType: e.target.value as MaterialType,
                  })
                }
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {MATERIAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Assigned Batch
              </label>
              <select
                value={form.batchId}
                onChange={(e) => {
                  const b = assignedBatches.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    batchId: e.target.value,
                    courseId: b?.courseId ?? form.courseId,
                  });
                }}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                {assignedBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Reference URL (Optional)"
              value={form.attachmentUrl}
              onChange={(e) =>
                setForm({ ...form, attachmentUrl: e.target.value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
              Local File Attachment (Demo Only)
            </label>
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setForm({ ...form, fileName: file.name });
              }}
              className="block w-full text-xs text-[#4B5E58] file:mr-3 file:rounded-full file:border-0 file:bg-[#F7F1E6] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#073F32]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full rounded-2xl bg-white border border-[#073F32]/14 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save & Publish
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(previewMat)}
        onClose={() => setPreviewMat(null)}
        title={previewMat?.title ?? "Material Preview"}
        subtitle={`${previewMat?.subject ?? ""} • ${previewMat?.materialType ?? ""}`}
      >
        {previewMat && (
          <div className="space-y-4 text-sm">
            <p className="text-[#4B5E58]">{previewMat.description}</p>
            <div className="rounded-2xl bg-[#FCF9F4] p-4 text-xs space-y-1.5 border border-[#073F32]/8">
              <p className="inline-flex items-center gap-1.5 font-bold text-[#073F32]">
                <FileText className="h-4 w-4 text-[#FF7058]" />
                {previewMat.fileName || "No local file attached"}
              </p>
              {previewMat.attachmentUrl && (
                <a
                  href={previewMat.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#FF7058] font-bold hover:underline block"
                >
                  Open Reference Link <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMaterial(deleteTarget.id);
        }}
        title="Delete Study Material?"
        description={`Remove "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
