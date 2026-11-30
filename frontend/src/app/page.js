import Link from "next/link";
import {
  ArrowLeftRightIcon,
  ArrowRightIcon,
  Building2Icon,
  ExternalLinkIcon,
  LockIcon,
  ReceiptTextIcon,
  ShieldCheckIcon,
} from "@/components/Icons";
import ZblLogo from "@/components/ZblLogo";
import DisclaimerBanner from "@/components/DisclaimerBanner";

const FEATURES = [
  {
    icon: Building2Icon,
    title: "Instant 10-Digit PKR Account",
    description:
      "Every ZBL registration provisions a dedicated 10-digit PKR bank account ready for testing deposits, payouts, and transfers.",
  },
  {
    icon: ArrowLeftRightIcon,
    title: "Atomic Bank Transfers",
    description:
      "Send PKR between active ZBL accounts with review confirmation, idempotent references, and real-time balance updates.",
  },
  {
    icon: ReceiptTextIcon,
    title: "Auditable Ledger History",
    description:
      "Inspect every transfer, settlement deposit, and off-ramp payout with clear transaction references and decimal-safe amounts.",
  },
  {
    icon: LockIcon,
    title: "HTTP-Only Session Security",
    description:
      "Authentication uses signed JWTs stored exclusively in HTTP-only cookies—never exposed to browser JavaScript.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#334155]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <ZblLogo href="/" />

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/signin"
              className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#142D4E] transition hover:bg-slate-50"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8]"
            >
              <span>Open an Account</span>
              <ArrowRightIcon className="h-4 w-4 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-medium text-[#142D4E]">
                  <ShieldCheckIcon className="h-4 w-4 text-[#2563EB]" />
                  <span>Simulated PKR Banking for Raahva Pay</span>
                </div>

                <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#142D4E] sm:text-5xl sm:leading-[1.12]">
                  Clean, reliable digital banking for{" "}
                  <span className="text-[#2563EB]">PKR operations.</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg">
                  Zeeshan Bank Limited (ZBL) provides customer PKR accounts,
                  instant account-to-account transfers, and transparent ledger
                  tracking—Purpose-built for end-to-end financial workflow testing
                  with Raahva Pay.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8]"
                  >
                    Open an Account
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/signin"
                    className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-semibold text-[#142D4E] transition hover:bg-slate-50"
                  >
                    Sign In to Online Banking
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    10-digit PKR accounts
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                    Idempotent transfers
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#142D4E]" />
                    HTTP-only cookie sessions
                  </span>
                </div>
              </div>

              {/* Hero Visual Summary Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#142D4E] p-6 text-white shadow-lg sm:p-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-300">
                        ZBL Digital Account
                      </p>
                      <p className="mt-1 text-lg font-semibold">
                        PKR Current Account
                      </p>
                    </div>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
                      Simulated
                    </span>
                  </div>

                  <div className="mt-6 rounded-xl bg-white/10 p-4">
                    <p className="text-xs text-slate-300">Account Capabilities</p>
                    <div className="mt-3 space-y-2.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200">Account Format</span>
                        <span className="font-mono font-semibold text-white">
                          10-Digit PKR
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200">Transfer Model</span>
                        <span className="font-medium text-white">
                          Atomic & Idempotent
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200">Precision</span>
                        <span className="font-mono font-medium text-white">
                          Decimal (18, 2)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-slate-300">
                    <span>Integrated testing partner</span>
                    <a
                      href="https://raahvapay.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-white hover:text-blue-200"
                    >
                      Raahva Pay
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Simulated Bank Notice */}
        <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
          <DisclaimerBanner />
        </section>

        {/* Features Section */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#142D4E] sm:text-3xl">
              Built for clarity and realistic banking flows
            </h2>
            <p className="mt-2.5 text-sm text-[#64748B] sm:text-base">
              Everything customers need to view balances, inspect transaction
              ledgers, and transfer PKR funds between ZBL accounts.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition hover:border-[#CBD5E1]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#142D4E]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#142D4E]">
              ZBL — Zeeshan Bank Limited
            </span>
            <span>•</span>
            <span>Simulated Testing Environment</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/signin" className="hover:text-[#142D4E]">
              Sign In
            </Link>
            <Link href="/signup" className="hover:text-[#142D4E]">
              Open an Account
            </Link>
            <a
              href="https://raahvapay.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
            >
              Raahva Pay
              <ExternalLinkIcon className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
