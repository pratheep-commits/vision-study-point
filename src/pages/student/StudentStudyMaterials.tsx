import { useMemo, useState } from "react";
import { ExternalLink, Eye, FileText, Search } from "lucide-react";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useActiveStudent } from "@/hooks/useActiveStudent";
import type { MaterialType, StudyMaterial } from "@/types/admin";

export function StudentStudyMaterials() {
  const { student, batch, batchTeacher, materials } = useActiveStudent();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | MaterialType>("All");
  const [preview, setPreview] = useState<StudyMaterial | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials
      .filter((m) => {
        if (
          q &&
          !m.title.toLowerCase().includes(q) &&
          !m.subject.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (typeFilter !== "All" && m.materialType !== typeFilter) return false;
        return true;
      })
      .sort((a, b) => b.uploadedDate.localeCompare(a.uploadedDate));
  }, [materials, search, typeFilter]);

  if (!student) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          Study Materials Library
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          Published notes, worksheets, and reference links for {batch?.name}
        </p>
      </div>

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes, assignments, subjects..."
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
            <option value="PDF">PDF</option>
            <option value="Notes">Notes</option>
            <option value="Assignment">Assignment</option>
            <option value="Worksheet">Worksheet</option>
            <option value="Reference Link">Reference Link</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#4B5E58]">
            No published study materials match your filter.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((mat) => (
              <Card
                key={mat.id}
                variant="cream"
                hoverable
                className="p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge tone="forest">{mat.materialType}</Badge>
                    <span className="text-[11px] text-[#4B5E58]">
                      {mat.uploadedDate}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#073F32]">
                    {mat.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#FF7058]">
                    {mat.subject} • {batchTeacher?.name ?? "Faculty"}
                  </p>
                  <p className="text-xs text-[#4B5E58] leading-relaxed">
                    {mat.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#073F32]/10">
                  <button
                    type="button"
                    onClick={() => setPreview(mat)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#073F32] hover:text-[#FF7058] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Open Details
                  </button>

                  {mat.attachmentUrl && (
                    <a
                      href={mat.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7058] hover:underline"
                    >
                      Open Link <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.title ?? "Study Resource"}
        subtitle={`${preview?.subject ?? ""} • ${preview?.materialType ?? ""}`}
      >
        {preview && (
          <div className="space-y-4 text-sm">
            <p className="text-[#4B5E58]">{preview.description}</p>
            <div className="rounded-2xl bg-[#FCF9F4] p-4 text-xs space-y-2 border border-[#073F32]/8">
              <p className="inline-flex items-center gap-1.5 font-bold text-[#073F32]">
                <FileText className="h-4 w-4 text-[#FF7058]" />
                {preview.fileName
                  ? `Demo Resource File: ${preview.fileName}`
                  : "No local file attached"}
              </p>
              {preview.attachmentUrl && (
                <a
                  href={preview.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#FF7058] font-bold hover:underline block"
                >
                  Open External Reference Link
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
