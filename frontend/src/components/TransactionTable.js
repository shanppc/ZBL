import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ReceiptTextIcon,
} from "@/components/Icons";
import {
  TransactionStatusBadge,
  TransactionTypeBadge,
} from "@/components/StatusBadge";
import { formatDateTime, formatPKR } from "@/lib/format";

/**
 * Renders a list of ZBL bank transactions with decimal-safe PKR formatting.
 * Responsive: table on md+ screens, stacked cards on mobile.
 */
export default function TransactionTable({
  transactions = [],
  currentAccountNumber,
  emptyTitle = "No transactions yet",
  emptyDescription = "Transactions for this account will appear here once a transfer, deposit, or payout occurs.",
}) {
  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[#64748B]">
          <ReceiptTextIcon className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-[#142D4E]">
          {emptyTitle}
        </h3>
        <p className="mt-1 max-w-sm text-sm text-[#64748B]">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <th className="px-5 py-3.5">Transaction</th>
              <th className="px-5 py-3.5">Counterparty</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {transactions.map((tx) => {
              const isCredit =
                currentAccountNumber &&
                tx.receiverAccountNumber === currentAccountNumber &&
                tx.senderAccountNumber !== currentAccountNumber;
              const counterparty = isCredit
                ? tx.senderAccountNumber
                : tx.receiverAccountNumber;

              return (
                <tr
                  key={tx.reference}
                  className="transition hover:bg-[#F8FAFC]/80"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isCredit
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-[#142D4E]"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeftIcon className="h-4 w-4" />
                        ) : (
                          <ArrowUpRightIcon className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-[#142D4E]">
                          {isCredit ? "Received" : "Sent"}
                        </p>
                        <p className="truncate font-mono text-xs text-[#64748B]">
                          {tx.reference}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-[#334155]">
                    {isCredit ? "From " : "To "}
                    {counterparty || "—"}
                  </td>
                  <td className="px-5 py-4">
                    <TransactionTypeBadge type={tx.type} />
                  </td>
                  <td className="px-5 py-4">
                    <TransactionStatusBadge status={tx.status} />
                  </td>
                  <td className="px-5 py-4 text-xs text-[#64748B] whitespace-nowrap">
                    {formatDateTime(tx.transactionDate)}
                  </td>
                  <td
                    className={`px-5 py-4 text-right font-mono text-sm font-semibold whitespace-nowrap ${
                      isCredit ? "text-emerald-700" : "text-[#142D4E]"
                    }`}
                  >
                    {isCredit ? "+ " : "- "}
                    {formatPKR(tx.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-[#E2E8F0] md:hidden">
        {transactions.map((tx) => {
          const isCredit =
            currentAccountNumber &&
            tx.receiverAccountNumber === currentAccountNumber &&
            tx.senderAccountNumber !== currentAccountNumber;
          const counterparty = isCredit
            ? tx.senderAccountNumber
            : tx.receiverAccountNumber;

          return (
            <div key={tx.reference} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isCredit
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-[#142D4E]"
                    }`}
                  >
                    {isCredit ? (
                      <ArrowDownLeftIcon className="h-4 w-4" />
                    ) : (
                      <ArrowUpRightIcon className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#142D4E]">
                      {isCredit ? "Received" : "Sent"}
                    </p>
                    <p className="font-mono text-xs text-[#64748B] truncate">
                      {isCredit ? "From " : "To "}
                      {counterparty || "—"}
                    </p>
                  </div>
                </div>
                <p
                  className={`font-mono text-sm font-semibold whitespace-nowrap ${
                    isCredit ? "text-emerald-700" : "text-[#142D4E]"
                  }`}
                >
                  {isCredit ? "+" : "-"} {formatPKR(tx.amount)}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <TransactionTypeBadge type={tx.type} />
                  <TransactionStatusBadge status={tx.status} />
                </div>
                <span className="text-[#64748B]">
                  {formatDateTime(tx.transactionDate)}
                </span>
              </div>
              <p className="mt-2 font-mono text-[11px] text-[#64748B] break-all">
                Ref: {tx.reference}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
