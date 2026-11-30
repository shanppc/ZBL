import { ExternalLinkIcon, InfoIcon } from "@/components/Icons";

/**
 * Unobtrusive simulated banking notice required on the dashboard.
 * Visually distinct from standard cards without looking like an error or warning.
 */
export default function DisclaimerBanner({ className = "" }) {
  return (
    <aside
      aria-label="Simulated bank notice"
      className={`rounded-xl border border-[#CBD5E1] bg-gradient-to-r from-[#EFF6FF] via-[#F8FAFC] to-[#FFFFFF] px-4 py-3 text-sm text-[#334155] shadow-xs ${className}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 sm:items-center">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#2563EB]/10 text-[#2563EB] sm:mt-0">
            <InfoIcon className="h-4 w-4" />
          </span>
          <p className="leading-snug text-[#334155]">
            <span className="font-semibold text-[#142D4E]">Simulated Bank:</span>{" "}
            ZBL is a simulated bank created for testing purposes for Raahva Pay.
            PKR balances and transactions have no real monetary value.
          </p>
        </div>
        <a
          href="https://raahvapay.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF] sm:self-auto"
        >
          raahvapay.com
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </a>
      </div>
    </aside>
  );
}
