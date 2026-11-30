"use client";

import { useState } from "react";
import { AlertCircleIcon, ArrowRightIcon, WalletIcon } from "@/components/Icons";
import { isValidAccountNumber } from "@/lib/format";
import { useBankSession } from "@/components/AppShell";

/**
 * Allows an authenticated customer to verify and load their 10-digit ZBL account
 * via GET /api/accounts/:accountNumber when not already cached from signup.
 */
export default function AccountLinkCard({
  title = "Verify Your ZBL Account Number",
  description = "Enter your 10-digit ZBL account number to load your live balance and transaction history. Ownership is verified directly with ZBL.",
}) {
  const { linkAccountNumber } = useBankSession();
  const [inputValue, setInputValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const cleaned = inputValue.replace(/\s+/g, "").trim();

    if (!isValidAccountNumber(cleaned)) {
      setError("Please enter a valid 10-digit numeric ZBL account number.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await linkAccountNumber(cleaned);
    } catch (err) {
      setError(
        err?.message ||
          "Could not verify this account number. Please confirm it belongs to your profile."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
          <WalletIcon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-[#142D4E]">{title}</h2>
          <p className="mt-1 text-sm text-[#64748B] leading-relaxed">
            {description}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start"
          >
            <div className="flex-1">
              <label htmlFor="accountNumberInput" className="sr-only">
                10-digit ZBL Account Number
              </label>
              <input
                id="accountNumberInput"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={inputValue}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setInputValue(digitsOnly);
                  if (error) setError("");
                }}
                placeholder="Enter 10-digit account number (e.g. 1234567890)"
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 font-mono text-sm text-[#142D4E] placeholder:font-sans placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Verifying..." : "Load Account"}
              {!submitting && <ArrowRightIcon className="h-4 w-4" />}
            </button>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
