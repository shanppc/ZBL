"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowLeftRightIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  ShieldCheckIcon,
} from "@/components/Icons";
import AccountLinkCard from "@/components/AccountLinkCard";
import CopyButton from "@/components/CopyButton";
import { AccountStatusBadge } from "@/components/StatusBadge";
import { useBankSession } from "@/components/AppShell";
import {
  ApiError,
  createTransfer,
  getFriendlyErrorMessage,
} from "@/lib/api";
import {
  formatPKR,
  generateTransferReference,
  isValidAccountNumber,
  toMinorUnits,
  validateTransferAmount,
} from "@/lib/format";

export default function TransferPage() {
  const {
    accountNumber,
    account,
    accountLoading,
    refreshAccount,
    handleSessionInvalid,
  } = useBankSession();

  const [step, setStep] = useState("form"); // form | review | success
  const [receiverAccountNumber, setReceiverAccountNumber] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [normalizedAmount, setNormalizedAmount] = useState("");
  const [reference, setReference] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  function handleReviewSubmit(event) {
    event.preventDefault();
    setError("");

    if (!accountNumber || !account) {
      setError("Your source account must be loaded before initiating a transfer.");
      return;
    }

    if (!account.isActive) {
      setError("Your account is currently inactive and cannot send transfers.");
      return;
    }

    const cleanedReceiver = receiverAccountNumber.trim();
    if (!isValidAccountNumber(cleanedReceiver)) {
      setError("Recipient account number must be exactly 10 digits.");
      return;
    }

    if (cleanedReceiver === accountNumber) {
      setError("Cannot transfer funds to the same account.");
      return;
    }

    const amountCheck = validateTransferAmount(amountInput);
    if (!amountCheck.valid) {
      setError(amountCheck.error);
      return;
    }

    if (toMinorUnits(amountCheck.normalized) > toMinorUnits(account.balance)) {
      setError(
        `Insufficient balance. Available balance is ${formatPKR(account.balance)}.`
      );
      return;
    }

    setNormalizedAmount(amountCheck.normalized);
    setReference(generateTransferReference());
    setStep("review");
  }

  async function handleConfirmTransfer() {
    if (!accountNumber || !normalizedAmount || !reference) return;

    setError("");
    setSubmitting(true);

    try {
      const response = await createTransfer({
        senderAccountNumber: accountNumber,
        receiverAccountNumber: receiverAccountNumber.trim(),
        amount: normalizedAmount,
        reference,
      });

      setReceipt(response?.data || null);
      setStep("success");
      await refreshAccount();
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        if (err.status === 401) {
          handleSessionInvalid();
          return;
        }
      }
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setStep("form");
    setReceiverAccountNumber("");
    setAmountInput("");
    setNormalizedAmount("");
    setReference("");
    setError("");
    setReceipt(null);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">
          Transfer Money
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Send simulated PKR between active 10-digit ZBL accounts.
        </p>
      </div>

      {!accountNumber && <AccountLinkCard />}

      {accountNumber && accountLoading && !account && (
        <div className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      )}

      {account && (
        <>
          {/* Source Account Summary */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                From Account
              </p>
              <div className="mt-1 flex items-center gap-2.5">
                <span className="font-mono text-base font-bold text-[#142D4E]">
                  {account.accountNumber}
                </span>
                <AccountStatusBadge isActive={account.isActive} />
              </div>
            </div>

            <div className="sm:text-right">
              <p className="text-xs text-[#64748B]">Available Balance</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-[#142D4E]">
                {formatPKR(account.balance)}
              </p>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <span
              className={`rounded-full px-2.5 py-1 ${
                step === "form"
                  ? "bg-[#142D4E] text-white"
                  : "bg-slate-200 text-[#334155]"
              }`}
            >
              1. Enter Details
            </span>
            <span>→</span>
            <span
              className={`rounded-full px-2.5 py-1 ${
                step === "review"
                  ? "bg-[#142D4E] text-white"
                  : "bg-slate-200 text-[#334155]"
              }`}
            >
              2. Review
            </span>
            <span>→</span>
            <span
              className={`rounded-full px-2.5 py-1 ${
                step === "success"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-200 text-[#334155]"
              }`}
            >
              3. Confirmed
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Enter Transfer Details */}
          {step === "form" && (
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-5 sm:p-7"
              noValidate
            >
              <div>
                <label
                  htmlFor="receiverAccountNumber"
                  className="block text-sm font-medium text-[#142D4E]"
                >
                  Recipient Account Number
                </label>
                <input
                  id="receiverAccountNumber"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={receiverAccountNumber}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setReceiverAccountNumber(digits);
                    if (error) setError("");
                  }}
                  placeholder="10-digit ZBL account number"
                  className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 font-mono text-sm text-[#142D4E] placeholder:font-sans placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="amount"
                  className="block text-sm font-medium text-[#142D4E]"
                >
                  Amount (PKR)
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm font-semibold text-[#64748B]">
                    PKR
                  </span>
                  <input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    required
                    value={amountInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9.]/g, "");
                      setAmountInput(val);
                      if (error) setError("");
                    }}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-14 pr-4 font-mono text-sm text-[#142D4E] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#64748B]">
                  Positive amount with up to 2 decimal places.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#64748B]">
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>
                  Ownership of your source account is verified server-side via
                  your authenticated ZBL session.
                </span>
              </div>

              <button
                type="submit"
                disabled={!account.isActive}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                Review Transfer
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </form>
          )}

          {/* Step 2: Review & Confirm */}
          {step === "review" && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-6 sm:p-7">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <ArrowLeftRightIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#142D4E]">
                    Review Transfer Details
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Please verify all details before confirming.
                  </p>
                </div>
              </div>

              <dl className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#64748B]">From Account</dt>
                  <dd className="font-mono font-semibold text-[#142D4E]">
                    {account.accountNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#64748B]">To Recipient Account</dt>
                  <dd className="font-mono font-semibold text-[#142D4E]">
                    {receiverAccountNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-[#E2E8F0] pt-3.5">
                  <dt className="font-medium text-[#142D4E]">Transfer Amount</dt>
                  <dd className="font-mono text-xl font-bold text-[#2563EB]">
                    {formatPKR(normalizedAmount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#64748B]">Idempotency Reference</dt>
                  <dd className="font-mono text-xs text-[#334155]">
                    {reference}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setError("");
                    setStep("form");
                  }}
                  className="rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#334155] transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                >
                  Back to Edit
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmTransfer}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Processing Transfer..." : "Confirm & Send"}
                  {!submitting && <ArrowRightIcon className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Receipt */}
          {step === "success" && receipt && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-6 sm:p-7">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2Icon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#142D4E]">
                    Transfer Completed
                  </h2>
                  <p className="mt-0.5 text-sm text-[#64748B]">
                    Funds have been transferred and recorded in the ZBL ledger.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Amount Sent</span>
                  <span className="font-mono text-lg font-bold text-[#142D4E]">
                    {formatPKR(receipt.transaction?.amount || normalizedAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Recipient Account</span>
                  <span className="font-mono font-semibold text-[#142D4E]">
                    {receipt.receiver?.accountNumber || receiverAccountNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">Updated Balance</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    {formatPKR(receipt.sender?.balance ?? account.balance)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                  <span className="text-[#64748B]">Reference</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-medium text-[#142D4E]">
                      {receipt.transaction?.reference || reference}
                    </span>
                    <CopyButton
                      value={receipt.transaction?.reference || reference}
                      label="Copy"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] cursor-pointer"
                >
                  Make Another Transfer
                </button>
                <Link
                  href="/app/transactions"
                  className="inline-flex flex-1 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#142D4E] transition hover:bg-slate-50"
                >
                  View Transaction History
                </Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
