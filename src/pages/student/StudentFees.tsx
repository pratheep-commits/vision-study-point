import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Info,
  Printer,
  Receipt,
} from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { Modal } from "@/components/admin/shared/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAdminData } from "@/context/AdminDataContext";
import { useActiveStudent } from "@/hooks/useActiveStudent";
import type { Payment } from "@/types/admin";

export function StudentFees() {
  const { data } = useAdminData();
  const { student, course, batch, feeRecord, feeSummary, payments } =
    useActiveStudent();

  const [receiptPayment, setReceiptPayment] = useState<Payment | null>(null);

  if (!student) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#073F32]">
          Fees & Payment History
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5E58]">
          View your fee breakdown, remaining balance, and printable receipts
        </p>
      </div>

      {/* Info Notice (No fake online payment) */}
      <div className="flex items-start gap-3 rounded-2xl bg-[#FCF9F4] border border-[#073F32]/12 p-4 text-xs text-[#4B5E58]">
        <Info className="h-4 w-4 text-[#073F32] shrink-0 mt-0.5" />
        <span>
          Fee payments are recorded by the Vision Study Point Administration
          desk. You can view your live balance and print official demo receipts
          below.
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Net Course Fee"
          value={`₹${feeSummary.netFee.toLocaleString("en-IN")}`}
          supporting={course?.name ?? "Annual Fee"}
          icon={IndianRupee}
          accent="forest"
        />
        <StatCard
          label="Amount Paid"
          value={`₹${(feeRecord?.amountPaid ?? 0).toLocaleString("en-IN")}`}
          supporting={`${payments.length} recorded receipts`}
          icon={CheckCircle2}
          accent="gold"
        />
        <StatCard
          label="Remaining Balance"
          value={`₹${feeSummary.balance.toLocaleString("en-IN")}`}
          supporting={`Status: ${feeSummary.status}`}
          icon={CreditCard}
          accent="coral"
        />
        <StatCard
          label="Next Due Date"
          value={feeRecord?.dueDate ?? "—"}
          supporting={
            feeRecord?.discount
              ? `Concession: ₹${feeRecord.discount.toLocaleString("en-IN")}`
              : "Standard schedule"
          }
          icon={Calendar}
          accent="cream"
        />
      </div>

      {/* Payment History */}
      <Card className="p-5 space-y-4">
        <h2 className="text-base font-extrabold text-[#073F32]">
          Payment History & Receipts
        </h2>

        {payments.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#4B5E58]">
            No fee payments recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#073F32]/10 text-[11px] uppercase tracking-wider text-[#4B5E58]">
                  <th className="pb-3 pr-4">Receipt No.</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Method</th>
                  <th className="pb-3 pr-4">Reference</th>
                  <th className="pb-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#073F32]/8">
                {payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-3.5 pr-4 font-extrabold text-[#073F32]">
                      {pay.receiptNo}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#4B5E58]">
                      {pay.date}
                    </td>
                    <td className="py-3.5 pr-4 font-bold text-[#073F32]">
                      ₹{pay.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge tone="forest">{pay.method}</Badge>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#4B5E58]">
                      {pay.referenceId}
                    </td>
                    <td className="py-3.5 text-right">
                      <Button
                        variant="cream"
                        size="sm"
                        onClick={() => setReceiptPayment(pay)}
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        View Receipt
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Printable Receipt Modal */}
      <Modal
        open={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
        title="Fee Payment Receipt"
      >
        {receiptPayment && (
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
                    {student.name} ({student.id})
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
                <span className="text-xs font-semibold">Amount Paid</span>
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
        )}
      </Modal>
    </div>
  );
}
