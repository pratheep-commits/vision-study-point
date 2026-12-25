import type { FeeRecord, FeeStatus, Session } from "@/types/admin";

/**
 * Computes remaining fee balance and status safely.
 */
export function getFeeSummary(record: FeeRecord, todayISO = "2026-12-25"): {
  netFee: number;
  balance: number;
  status: FeeStatus;
} {
  const netFee = Math.max(0, record.totalFee - record.discount);
  const balance = Math.max(0, netFee - record.amountPaid);

  let status: FeeStatus = "Pending";
  if (balance === 0) {
    status = "Paid";
  } else if (record.dueDate < todayISO && balance > 0) {
    status = "Overdue";
  } else if (record.amountPaid > 0) {
    status = "Partial";
  }

  return { netFee, balance, status };
}

/**
 * Calculates letter grade from percentage.
 */
export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

/**
 * Checks whether two HH:mm time ranges overlap.
 */
export function timesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && startB < endA;
}

/**
 * Detects teacher, classroom, or batch scheduling conflicts on the same date.
 */
export function findSessionConflict(
  candidate: Omit<Session, "id"> & { id?: string },
  existing: Session[]
): string | null {
  for (const ses of existing) {
    if (ses.id === candidate.id) continue;
    if (ses.status === "Cancelled") continue;
    if (ses.date !== candidate.date) continue;
    if (!timesOverlap(candidate.startTime, candidate.endTime, ses.startTime, ses.endTime)) {
      continue;
    }

    if (ses.teacherId === candidate.teacherId) {
      return `Teacher conflict: already scheduled for "${ses.title}" (${ses.startTime}–${ses.endTime}).`;
    }
    if (ses.classroom.toLowerCase() === candidate.classroom.toLowerCase()) {
      return `Classroom conflict: ${ses.classroom} is booked for "${ses.title}" (${ses.startTime}–${ses.endTime}).`;
    }
    if (ses.batchId === candidate.batchId) {
      return `Batch conflict: this batch already has "${ses.title}" (${ses.startTime}–${ses.endTime}).`;
    }
  }
  return null;
}

/**
 * Exports an array of flat objects to a downloadable CSV file.
 */
export function exportToCsv(filename: string, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: string | number) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(",")),
  ];

  const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
