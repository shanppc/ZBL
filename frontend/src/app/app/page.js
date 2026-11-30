"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowLeftRightIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  ReceiptTextIcon,
  RefreshCwIcon,
  WalletIcon,
} from "@/components/Icons";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import AccountLinkCard from "@/components/AccountLinkCard";
import CopyButton from "@/components/CopyButton";
import { AccountStatusBadge } from "@/components/StatusBadge";
import TransactionTable from "@/components/TransactionTable";
import { useBankSession } from "@/components/AppShell";
import {
  ApiError,
  getAccountTransactions,
  getFriendlyErrorMessage,
} from "@/lib/api";
import { formatPKR } from "@/lib/format";

export default function DashboardPage() {
  const {
    displayName,
    accountNumber,
    account,
    accountLoading,
    accountError,
    refreshAccount,
    handleSessionInvalid,
  } = useBankSession();

  const [txState, setTxState] = useState({
    accountNumber: null,
    items: [],
    error: "",
  });
  const [txRefreshing, setTxRefreshing] = useState(false);

  useEffect(() => {
    if (!accountNumber) return;
    let cancelled = false;
    const controller = new AbortController();

    getAccountTransactions(accountNumber, controller.signal)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setTxState({
          accountNumber,
          items: list.slice(0, 5),
          error: "",
        });
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          handleSessionInvalid();
          return;
        }
        setTxState({
          accountNumber,
          items: [],
          error: getFriendlyErrorMessage(err),
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [accountNumber, handleSessionInvalid]);

  const fetchLatestTransactions = useCallback(
    async (accNum) => {
      if (!accNum) return;
      setTxRefreshing(true);
      try {
        const res = await getAccountTransactions(accNum);
        const list = Array.isArray(res?.data) ? res.data : [];
        setTxState({
          accountNumber: accNum,
          items: list.slice(0, 5),
          error: "",
        });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          handleSessionInvalid();
          return;
        }
        setTxState({
          accountNumber: accNum,
          items: [],
          error: getFriendlyErrorMessage(err),
        });
      } finally {
        setTxRefreshing(false);
      }
    },
    [handleSessionInvalid]
  );

  const txLoading =
    txRefreshing ||
    (Boolean(accountNumber) && txState.accountNumber !== accountNumber);
  const transactions =
    txState.accountNumber === accountNumber ? txState.items : [];
  const txError = txState.accountNumber === accountNumber ? txState.error : "";

  async function handleRefreshAll() {
    if (!accountNumber) return;
    await Promise.all([
      refreshAccount(),
      fetchLatestTransactions(accountNumber),
    ]);
  }

  return (
    <div className="space-y-6">
      {/* Required Simulated Bank Disclaimer */}
      <DisclaimerBanner />

      {/* Welcome Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Here is an overview of your ZBL PKR account and recent activity.
          </p>
        </div>

        {accountNumber && (
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={accountLoading || txLoading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:bg-slate-50 disabled:opacity-60 sm:self-auto cursor-pointer"
          >
            <RefreshCwIcon
              className={`h-3.5 w-3.5 ${
                accountLoading || txLoading ? "animate-spin" : ""
              }`}
            />
            Refresh Data
          </button>
        )}
      </div>

      {/* If account number is not yet linked on this browser */}
      {!accountNumber && <AccountLinkCard />}

      {/* Account Error State */}
      {accountNumber && accountError && !account && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
          <div className="flex items-start gap-3">
            <AlertCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold">Could not load account details</p>
              <p className="mt-1">{accountError}</p>
              <button
                type="button"
                onClick={handleRefreshAll}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-300 hover:bg-rose-100/50 cursor-pointer"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Overview & Quick Actions */}
      {accountNumber &&
        (accountLoading && !account ? (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="h-48 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white lg:col-span-2" />
            <div className="h-48 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          </div>
        ) : account ? (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Primary Balance Card */}
            <section className="rounded-2xl border border-[#E2E8F0] bg-[#142D4E] p-6 text-white shadow-sm lg:col-span-2 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                    <WalletIcon className="h-5 w-5 text-blue-200" />
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-300">
                      ZBL PKR Account
                    </p>
                    <p className="text-sm font-medium text-white">
                      Available Balance
                    </p>
                  </div>
                </div>
                <AccountStatusBadge isActive={account.isActive} />
              </div>

              <div className="mt-6">
                <p className="font-mono text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {formatPKR(account.balance)}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs text-slate-300">
                    Account Number:
                  </span>
                  <span className="font-mono text-sm font-semibold tracking-wider text-white">
                    {account.accountNumber}
                  </span>
                  <CopyButton
                    value={account.accountNumber}
                    label="Copy"
                    className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20"
                  />
                </div>

                <Link
                  href="/app/accounts"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-200 hover:text-white"
                >
                  Account Details
                  <ChevronRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>

            {/* Quick Actions Card */}
            <section className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div>
                <h2 className="text-base font-semibold text-[#142D4E]">
                  Quick Actions
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Manage funds and review ledger activity.
                </p>

                <div className="mt-5 space-y-3">
                  <Link
                    href="/app/transfer"
                    className="flex items-center justify-between rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ArrowLeftRightIcon className="h-4 w-4" />
                      Send Money
                    </span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/app/transactions"
                    className="flex items-center justify-between rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-semibold text-[#142D4E] transition hover:bg-slate-50"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ReceiptTextIcon className="h-4 w-4 text-[#2563EB]" />
                      Transaction History
                    </span>
                    <ChevronRightIcon className="h-4 w-4 text-[#64748B]" />
                  </Link>
                </div>
              </div>

              <p className="mt-5 text-[11px] text-[#64748B]">
                Transfers settle atomically across active 10-digit ZBL accounts.
              </p>
            </section>
          </div>
        ) : null)}

      {/* Latest 5 Transactions */}
      {accountNumber && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#142D4E]">
                Recent Transactions
              </h2>
              <p className="text-xs text-[#64748B]">
                Latest 5 transactions for account{" "}
                <span className="font-mono font-medium text-[#334155]">
                  {accountNumber}
                </span>
              </p>
            </div>
            <Link
              href="/app/transactions"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              View All
              <ChevronRightIcon className="h-4 w-4" />
            </Link>
          </div>

          {txLoading ? (
            <div className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-white p-5">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-12 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : txError ? (
            <div className="flex items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <div className="flex items-start gap-2.5">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{txError}</span>
              </div>
              <button
                type="button"
                onClick={() => fetchLatestTransactions(accountNumber)}
                className="shrink-0 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-300 hover:bg-rose-100/50 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <TransactionTable
              transactions={transactions}
              currentAccountNumber={accountNumber}
              emptyTitle="No recent transactions"
              emptyDescription="Your latest 5 transfers, deposits, and payouts will appear here."
            />
          )}
        </section>
      )}
    </div>
  );
}
