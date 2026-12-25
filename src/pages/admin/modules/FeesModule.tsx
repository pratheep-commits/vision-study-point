import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  IndianRupee,
  Percent,
  Printer,
  Receipt,
  Search,
} from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAdminData } from "@/context/AdminDataContext";
import { exportToCsv, getFeeSummary } from "@/lib/adminUtils";
import type { FeeStatus, Payment, PaymentMethod } from "@/types/admin";

export function FeesModule() {
  const { data, recordPayment, updateFeeAdjustment } = useAdminData();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | FeeStatus>("All");

  // Payment Modal
  const [payStudentId, setPayStudentId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState("2026-12-25");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("UPI");
  const [payRef, setPayRef] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [payError, setPayError] = useState("");

  // Concession Modal
  const [adjStudentId, setAdjStudentId] = useState<string | null>(null);
  const [adjDiscount, setAdjDiscount] = useState("0");
  const [adjDueDate, setAdjDueDate] = useState("2026-12-30");
  const [adjNote, setAdjNote] = useState("");

  // Receipt Modal
  const [receiptPayment, setReceiptPayment] = useState<Payment | null>(null);

  const metrics = useMemo(() => {
    let expected = 0;
    let collected = 0;
    let pending = 0;
    let overdue = 0;

    data.feeRecords.forEach((r) => {
      const { netFee, balance, status } = getFeeSummary(r);
      expected += netFee;
      collected += r.amountPaid;
      pending += balance;
      if (status === "Overdue") overdue += balance;
    });

    const pct = expected > 0 ? Math.round((collected / expected) * 100) : 100;
    return { expected, collected, pending, overdue, pct };
  }, [data.feeRecords]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.feeRecords
      .map((rec) => {
        const student = data.students.find((s) => s.id === rec.studentId);
        const batch = data.batches.find((b) => b.id === student?.batchId);
        const summary = getFeeSummary(rec);
        return { rec, student, batch, ...summary };
      })
      .filter((item) => {
        if (!item.student) return false;
        if (
          q &&
          !item.student.name.toLowerCase().includes(q) &&
          !item.student.id.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (statusFilter !== "All" && item.status !== statusFilter) return false;
        return true;
      });
  }, [data.feeRecords, data.students, data.batches, search, statusFilter]);

  const openPaymentModal = (studentId: string, balance: number) => {
    setPayStudentId(studentId);
    setPayAmount(String(balance));
    setPayDate("2026-12-25");
    setPayMethod("UPI");
    setPayRef(`REF-${Math.floor(100000 + Math.random() * 899999)}`);
    setPayNotes("Tuition Installment");
    setPayError("");
  };

  const handlePaymentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!payStudentId) return;
    const res = recordPayment({
      studentId: payStudentId,
      amount: Number(payAmount) || 0,
      date: payDate,
      method: payMethod,
      referenceId: payRef.trim() || "DEMO-REF",
      notes: payNotes.trim(),
    });
    if (res.error) {
      setPayError(res.error);
      return;
    }
    setPayStudentId(null);
    if (res.payment) {
      setReceiptPayment(res.payment);
    }
  };

  const openConcessionModal = (studentId: string) => {
    const rec = data.feeRecords.find((f) => f.studentId === studentId);
    if (!rec) return;
    setAdjStudentId(studentId);
    setAdjDiscount(String(rec.discount));
    setAdjDueDate(rec.dueDate);
    setAdjNote(rec.concessionNote ?? "");
  };

  const handleConcessionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!adjStudentId) return;
    updateFeeAdjustment(
      adjStudentId,
      Math.max(0, Number(adjDiscount) || 0),
      adjDueDate,
      adjNote
    );
    setAdjStudentId(null);
  };

  const handleExport = () => {
    exportToCsv(
      "vision-study-point-fees.csv",
      rows.map((r) => ({
        StudentID: r.student?.id ?? "",
        StudentName: r.student?.name ?? "",
        Batch: r.batch?.name ?? "",
        NetFee: r.netFee,
        Paid: r.rec.amountPaid,
        Balance: r.balance,
        DueDate: r.rec.dueDate,
        Status: r.status,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073F32]">
            Fee Management
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5E58]">
            Record tuition payments, manage concessions, and generate demo receipts
          </p>
        </div>
        <Button variant="cream" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Expected"
          value={`₹${metrics.expected.toLocaleString("en-IN")}`}
          supporting="Net of discounts"
          icon={IndianRupee}
          accent="forest"
        />
        <StatCard
          label="Collected"
          value={`₹${metrics.collected.toLocaleString("en-IN")}`}
          supporting="Recorded receipts"
          icon={CheckCircle2}
          accent="gold"
        />
        <StatCard
          label="Pending Fees"
          value={`₹${metrics.pending.toLocaleString("en-IN")}`}
          supporting="Outstanding balance"
          icon={CreditCard}
          accent="cream"
        />
        <StatCard
          label="Overdue Fees"
          value={`₹${metrics.overdue.toLocaleString("en-IN")}`}
          supporting="Past due date"
          icon={AlertCircle}
          accent="coral"
        />
        <StatCard
          label="Collection Rate"
          value={`${metrics.pct}%`}
          supporting="Overall realization"
          icon={Percent}
          accent="forest"
        />
      </div>

      {/* Fee Records Table */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5E58]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name or ID..."
              className="h-10 w-full rounded-xl bg-[#FCF9F4] border border-[#073F32]/12 pl-10 pr-3 text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Paid", "Partial", "Pending", "Overdue"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    statusFilter === st
                      ? "bg-[#073F32] text-white"
                      : "bg-[#FCF9F4] text-[#4B5E58]"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                <th className="pb-3 pr-4">Student</th>
                <th className="pb-3 pr-4">Batch</th>
                <th className="pb-3 pr-4">Net Fee</th>
                <th className="pb-3 pr-4">Paid</th>
                <th className="pb-3 pr-4">Balance</th>
                <th className="pb-3 pr-4">Due Date</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#073F32]/8">
              {rows.map(({ rec, student, batch, netFee, balance, status }) => (
                <tr key={rec.id} className="hover:bg-[#FCF9F4]/80">
                  <td className="py-3.5 pr-4">
                    <p className="font-bold text-[#073F32]">{student?.name}</p>
                    <p className="text-[11px] text-[#4B5E58]">{student?.id}</p>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#172A24]">
                    {batch?.name}
                  </td>
                  <td className="py-3.5 pr-4 text-xs font-semibold">
                    ₹{netFee.toLocaleString("en-IN")}
                    {rec.discount > 0 && (
                      <span className="block text-[10px] text-[#073F32]">
                        -₹{rec.discount.toLocaleString("en-IN")} disc.
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 text-xs font-bold text-[#073F32]">
                    ₹{rec.amountPaid.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3.5 pr-4 text-xs font-extrabold text-[#FF7058]">
                    ₹{balance.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#4B5E58]">
                    {rec.dueDate}
                  </td>
                  <td className="py-3.5 pr-4">
                    <Badge
                      tone={
                        status === "Paid"
                          ? "forest"
                          : status === "Partial"
                          ? "gold"
                          : "coral"
                      }
                    >
                      {status}
                    </Badge>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {balance > 0 && student && (
                        <Button
                          variant="coral"
                          size="sm"
                          onClick={() => openPaymentModal(student.id, balance)}
                        >
                          Record Payment
                        </Button>
                      )}
                      {student && (
                        <Button
                          variant="cream"
                          size="sm"
                          onClick={() => openConcessionModal(student.id)}
                        >
                          Concession
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent Payment Receipts */}
      <Card className="p-5 space-y-3">
        <h2 className="text-base font-extrabold text-[#073F32]">
          Payment History & Demo Receipts
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.payments.map((pay) => {
            const student = data.students.find((s) => s.id === pay.studentId);
            return (
              <div
                key={pay.id}
                className="flex items-center justify-between rounded-2xl bg-[#FCF9F4] p-3.5 border border-[#073F32]/8"
              >
                <div>
                  <p className="text-xs font-extrabold text-[#073F32]">
                    {pay.receiptNo}
                  </p>
                  <p className="text-xs text-[#172A24]">{student?.name}</p>
                  <p className="text-[11px] text-[#4B5E58]">
                    {pay.date} • {pay.method}
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-sm font-extrabold text-[#073F32]">
                    ₹{pay.amount.toLocaleString("en-IN")}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReceiptPayment(pay)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF7058] hover:underline cursor-pointer"
                  >
                    <Receipt className="h-3 w-3" />
                    View Receipt
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(payStudentId)}
        onClose={() => setPayStudentId(null)}
        title="Record Fee Payment"
        subtitle="Recordkeeping entry only — updates fee balance and analytics immediately."
      >
        <form onSubmit={handlePaymentSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Amount (₹)"
              type="number"
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
            />
            <Input
              label="Payment Date"
              type="date"
              required
              value={payDate}
              onChange={(e) => setPayDate(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]">
                Payment Method
              </label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                className="h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 px-4 text-sm"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
              </select>
            </div>
            <Input
              label="Reference / Transaction ID"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
            />
          </div>
          <Input
            label="Notes"
            value={payNotes}
            onChange={(e) => setPayNotes(e.target.value)}
          />
          {payError && (
            <p className="text-xs font-semibold text-[#FF7058]">{payError}</p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setPayStudentId(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Payment Record
            </Button>
          </div>
        </form>
      </Modal>

      {/* Concession / Due Date Modal */}
      <Modal
        open={Boolean(adjStudentId)}
        onClose={() => setAdjStudentId(null)}
        title="Fee Concession & Due Date"
      >
        <form onSubmit={handleConcessionSubmit} className="space-y-4">
          <Input
            label="Discount / Scholarship (₹)"
            type="number"
            value={adjDiscount}
            onChange={(e) => setAdjDiscount(e.target.value)}
          />
          <Input
            label="Fee Due Date"
            type="date"
            value={adjDueDate}
            onChange={(e) => setAdjDueDate(e.target.value)}
          />
          <Input
            label="Concession Note"
            value={adjNote}
            onChange={(e) => setAdjNote(e.target.value)}
            placeholder="e.g. Merit Scholarship"
          />
          <div className="flex justify-end gap-2">
            <Button variant="cream" onClick={() => setAdjStudentId(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Apply Adjustment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Printable Demo Receipt Modal */}
      <Modal
        open={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
        title="Fee Payment Receipt (Demo)"
      >
        {receiptPayment && (() => {
          const st = data.students.find(
            (s) => s.id === receiptPayment.studentId
          );
          const batch = data.batches.find((b) => b.id === st?.batchId);
          return (
            <div className="space-y-5">
              <div className="rounded-2xl border-2 border-dashed border-[#073F32]/20 bg-[#FCF9F4] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#073F32]/10 pb-3">
                  <div>
                    <p className="text-base font-extrabold text-[#073F32]">
                      {data.settings.institutionName}
                    </p>
                    <p className="text-[11px] text-[#4B5E58]">
                      {data.settings.tagline}
                    </p>
                  </div>
                  <Badge tone="forest">{receiptPayment.receiptNo}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#4B5E58]">Student</p>
                    <p className="font-bold text-[#073F32]">
                      {st?.name} ({st?.id})
                    </p>
                  </div>
                  <div>
                    <p className="text-[#4B5E58]">Batch</p>
                    <p className="font-bold text-[#073F32]">{batch?.name}</p>
                  </div>
                  <div>
                    <p className="text-[#4B5E58]">Payment Date</p>
                    <p className="font-semibold">{receiptPayment.date}</p>
                  </div>
                  <div>
                    <p className="text-[#4B5E58]">Method & Ref</p>
                    <p className="font-semibold">
                      {receiptPayment.method} • {receiptPayment.referenceId}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#073F32] px-4 py-3 text-white">
                  <span className="text-xs font-semibold">Amount Recorded</span>
                  <span className="text-lg font-extrabold text-[#E8B75B]">
                    ₹{receiptPayment.amount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="cream" onClick={() => setReceiptPayment(null)}>
                  Close
                </Button>
                <Button variant="primary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Print Receipt
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
