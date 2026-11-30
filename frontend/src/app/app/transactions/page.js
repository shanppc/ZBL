"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircleIcon,
  RefreshCwIcon,
  SearchIcon,
} from "@/components/Icons";
import AccountLinkCard from "@/components/AccountLinkCard";
import TransactionTable from "@/components/TransactionTable";
import { useBankSession } from "@/components/AppShell";
import {
  ApiError,
  getAccountTransactions,
  getFriendlyErrorMessage,
} from "@/lib/api";

export default function TransactionsPage() {
  const { accountNumber, handleSessionInvalid } = useBankSession();

  const [txState, setTxState] = useState({
    accountNumber: null,
    items: [],
    error: "",
  });
  const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    if (!accountNumber) return;
    let cancelled = false;
    const controller = new AbortController();

    getAccountTransactions(accountNumber, controller.signal)
      .then((res) => {
        if (cancelled) return;
        setTxState({
          accountNumber,
          items: Array.isArray(res?.data) ? res.data : [],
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

  const loadTransactions = useCallback(
    async (accNum) => {
      if (!accNum) return;
      setRefreshing(true);
      try {
        const res = await getAccountTransactions(accNum);
        setTxState({
          accountNumber: accNum,
          items: Array.isArray(res?.data) ? res.data : [],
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
        setRefreshing(false);
      }
    },
    [handleSessionInvalid]
  );

  const loading =
    refreshing ||
    (Boolean(accountNumber) && txState.accountNumber !== accountNumber);
  const error = txState.accountNumber === accountNumber ? txState.error : "";

  const filteredTransactions = useMemo(() => {
    const transactions =
      txState.accountNumber === accountNumber ? txState.items : [];
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== "ALL" && tx.type !== typeFilter) return false;
      if (statusFilter !== "ALL" && tx.status !== statusFilter) return false;
      if (!query) return true;

      return (
        String(tx.reference || "").toLowerCase().includes(query) ||
        String(tx.senderAccountNumber || "").toLowerCase().includes(query) ||
        String(tx.receiverAccountNumber || "").toLowerCase().includes(query)
      );
    });
  }, [txState, accountNumber, searchQuery, typeFilter, statusFilter]);

  const totalCount =
    txState.accountNumber === accountNumber ? txState.items.length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">
            Transaction History
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {accountNumber
              ? `Showing transactions for account ${accountNumber} (newest first).`
              : "Verify your 10-digit account number to view transaction history."}
          </p>
        </div>

        {accountNumber && (
          <button
            type="button"
            onClick={() => loadTransactions(accountNumber)}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:bg-slate-50 disabled:opacity-60 sm:self-auto cursor-pointer"
          >
            <RefreshCwIcon
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        )}
      </div>

      {!accountNumber && <AccountLinkCard />}

      {accountNumber && (
        <>
          {/* Filter Toolbar */}
          <div className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by reference or account number..."
                className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2 pl-10 pr-3.5 text-sm text-[#142D4E] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="typeFilter" className="sr-only">
                Filter by type
              </label>
              <select
                id="typeFilter"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#142D4E] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              >
                <option value="ALL">All Types</option>
                <option value="TRANSFER">Transfer</option>
                <option value="DEPOSIT">Deposit</option>
                <option value="PAYOUT">Payout</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="statusFilter" className="sr-only">
                Filter by status
              </label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#142D4E] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              >
                <option value="ALL">All Statuses</option>
                <option value="COMPLETED">Completed</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="space-y-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-5">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="h-12 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : error ? (
            <div className="flex items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
              <div className="flex items-start gap-2.5">
                <AlertCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">Failed to load transactions</p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => loadTransactions(accountNumber)}
                className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-300 hover:bg-rose-100/50 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#64748B]">
                Showing {filteredTransactions.length} of {totalCount}{" "}
                {totalCount === 1 ? "transaction" : "transactions"}
              </p>
              <TransactionTable
                transactions={filteredTransactions}
                currentAccountNumber={accountNumber}
                emptyTitle={
                  totalCount
                    ? "No matching transactions"
                    : "No transactions found"
                }
                emptyDescription={
                  totalCount
                    ? "Try clearing your search or status/type filters."
                    : "When transfers, deposits, or payouts occur on this account, they will appear here."
                }
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
