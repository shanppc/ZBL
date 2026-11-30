"use client";

import Link from "next/link";
import {
  LockIcon,
  LogOutIcon,
  ShieldCheckIcon,
  UserIcon,
  WalletIcon,
} from "@/components/Icons";
import CopyButton from "@/components/CopyButton";
import { AccountStatusBadge } from "@/components/StatusBadge";
import { useBankSession } from "@/components/AppShell";

export default function ProfilePage() {
  const { profile, customerMeta, accountNumber, account, logout } =
    useBankSession();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">
          Customer Profile
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Authenticated customer identity and active session details.
        </p>
      </div>

      {/* Customer Identity Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#142D4E] text-white">
              <UserIcon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#142D4E]">
                {customerMeta?.name || "Authenticated ZBL Customer"}
              </h2>
              <p className="text-sm text-[#64748B]">
                {customerMeta?.email || "Session verified via HTTP-only cookie"}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 sm:self-auto">
            <ShieldCheckIcon className="h-3.5 w-3.5" />
            Verified Session
          </span>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <dt className="text-xs font-medium text-[#64748B]">Customer ID</dt>
            <dd className="mt-1.5 flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[#142D4E] break-all">
                {profile?.id || "—"}
              </span>
              {profile?.id && <CopyButton value={profile.id} label="Copy" />}
            </dd>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <dt className="text-xs font-medium text-[#64748B]">Role</dt>
            <dd className="mt-1.5 font-mono text-sm font-semibold text-[#142D4E]">
              {profile?.role || "CUSTOMER"}
            </dd>
          </div>

          {customerMeta?.name && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <dt className="text-xs font-medium text-[#64748B]">Full Name</dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#142D4E]">
                {customerMeta.name}
              </dd>
            </div>
          )}

          {customerMeta?.email && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <dt className="text-xs font-medium text-[#64748B]">
                Email Address
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#142D4E]">
                {customerMeta.email}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Linked Account Summary */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <WalletIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#142D4E]">
                Linked Bank Account
              </h2>
              <p className="text-xs text-[#64748B]">
                {accountNumber
                  ? `Account ${accountNumber}`
                  : "No account linked in this session yet"}
              </p>
            </div>
          </div>

          {account ? (
            <AccountStatusBadge isActive={account.isActive} />
          ) : (
            <Link
              href="/app/accounts"
              className="rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Link Account
            </Link>
          )}
        </div>
      </section>

      {/* Security & Sign Out */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#142D4E]">
              <LockIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#142D4E]">
                Session Security
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B] leading-relaxed">
                Your session is verified through an HTTP-only cookie (`token`)
                with a 15-minute expiration. JWTs are never stored in browser
                JavaScript.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
          >
            <LogOutIcon className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </section>
    </div>
  );
}
