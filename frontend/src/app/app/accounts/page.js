"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowLeftRightIcon,
  ReceiptTextIcon,
  RefreshCwIcon,
  WalletIcon,
} from "@/components/Icons";
import AccountLinkCard from "@/components/AccountLinkCard";
import CopyButton from "@/components/CopyButton";
import { AccountStatusBadge } from "@/components/StatusBadge";
import { useBankSession } from "@/components/AppShell";
import { formatDateTime, formatPKR } from "@/lib/format";

export default function AccountsPage() {
  const {
    accountNumber,
    account,
    accountLoading,
    accountError,
    refreshAccount,
  } = useBankSession();

  const [showSwitchAccount, setShowSwitchAccount] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">
            Account Details
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Live details retrieved directly from your ZBL bank account record.
          </p>
        </div>

        {accountNumber && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={refreshAccount}
              disabled={accountLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCwIcon
                className={`h-3.5 w-3.5 ${accountLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setShowSwitchAccount((prev) => !prev)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#142D4E] transition hover:bg-slate-50 cursor-pointer"
            >
              {showSwitchAccount ? "Cancel" : "Switch Account"}
            </button>
          </div>
        )}
      </div>

      {!accountNumber && <AccountLinkCard />}

      {accountNumber && showSwitchAccount && (
        <AccountLinkCard
          title="Load Another ZBL Account"
          description="Enter another 10-digit account number owned by your customer profile to verify and switch to it."
        />
      )}

      {accountNumber && accountError && !account && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
          <AlertCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Unable to load account</p>
            <p className="mt-1">{accountError}</p>
          </div>
        </div>
      )}

      {accountNumber && accountLoading && !account && (
        <div className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      )}

      {account && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <WalletIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                    PKR Bank Account
                  </p>
                  <div className="mt-1 flex items-center gap-2.5">
                    <span className="font-mono text-xl font-bold text-[#142D4E]">
                      {account.accountNumber}
                    </span>
                    <CopyButton value={account.accountNumber} label="Copy" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start sm:items-end">
                <span className="text-xs text-[#64748B]">Current Balance</span>
                <span className="mt-1 font-mono text-2xl font-bold text-[#142D4E] sm:text-3xl">
                  {formatPKR(account.balance)}
                </span>
              </div>
            </div>

            <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <dt className="text-xs font-medium text-[#64748B]">
                  Account Status
                </dt>
                <dd className="mt-2">
                  <AccountStatusBadge isActive={account.isActive} />
                </dd>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <dt className="text-xs font-medium text-[#64748B]">
                  Account ID
                </dt>
                <dd className="mt-1.5 font-mono text-xs font-medium text-[#142D4E] break-all">
                  {account.id}
                </dd>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <dt className="text-xs font-medium text-[#64748B]">
                  Customer ID
                </dt>
                <dd className="mt-1.5 font-mono text-xs font-medium text-[#142D4E] break-all">
                  {account.customerId}
                </dd>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <dt className="text-xs font-medium text-[#64748B]">
                  Opened On
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[#142D4E]">
                  {formatDateTime(account.createdAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-[#E2E8F0] pt-6">
              <Link
                href="/app/transfer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
              >
                <ArrowLeftRightIcon className="h-4 w-4" />
                Transfer Funds
              </Link>
              <Link
                href="/app/transactions"
                className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#142D4E] transition hover:bg-slate-50"
              >
                <ReceiptTextIcon className="h-4 w-4 text-[#2563EB]" />
                View Transactions
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
