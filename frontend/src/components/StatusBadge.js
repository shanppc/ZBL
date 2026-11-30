export function AccountStatusBadge({ isActive }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isActive
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
          : "bg-slate-100 text-[#64748B] ring-1 ring-inset ring-slate-300"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? "bg-emerald-600" : "bg-slate-400"
        }`}
      />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

const TX_STATUS_STYLES = {
  COMPLETED:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  PENDING: "bg-blue-50 text-[#2563EB] ring-1 ring-inset ring-blue-600/20",
  FAILED: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
};

export function TransactionStatusBadge({ status }) {
  const normalized = String(status || "UNKNOWN").toUpperCase();
  const style =
    TX_STATUS_STYLES[normalized] ||
    "bg-slate-100 text-[#64748B] ring-1 ring-inset ring-slate-300";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {normalized}
    </span>
  );
}

const TX_TYPE_STYLES = {
  TRANSFER: "bg-slate-100 text-[#142D4E]",
  DEPOSIT: "bg-blue-50 text-[#2563EB]",
  PAYOUT: "bg-indigo-50 text-indigo-700",
};

export function TransactionTypeBadge({ type }) {
  const normalized = String(type || "TRANSFER").toUpperCase();
  const style = TX_TYPE_STYLES[normalized] || "bg-slate-100 text-[#334155]";

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {normalized}
    </span>
  );
}
