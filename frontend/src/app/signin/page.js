"use client";

import { Suspense, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
} from "@/components/Icons";
import ZblLogo from "@/components/ZblLogo";
import {
  ApiError,
  getCustomerProfile,
  getFriendlyErrorMessage,
  loginCustomer,
} from "@/lib/api";
import { saveCustomerMeta, setLoggedOutFlag } from "@/lib/session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const subscribeNoop = () => () => {};

function getNewAccountSnapshot() {
  try {
    return window.sessionStorage.getItem("zbl_newly_created_account") || "";
  } catch {
    return "";
  }
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const isRegistered = searchParams.get("registered") === "1";
  const isSessionExpired = searchParams.get("sessionExpired") === "1";
  const isLoggedOut = searchParams.get("loggedOut") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const newAccountNumber = useSyncExternalStore(
    subscribeNoop,
    getNewAccountSnapshot,
    () => ""
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const loginRes = await loginCustomer({
        email: email.trim(),
        password,
      });

      setLoggedOutFlag(false);
      if (loginRes?.user) {
        saveCustomerMeta(loginRes.user);
      }

      // Verify that the HTTP-only cookie session was actually established.
      const profileRes = await getCustomerProfile();
      if (!profileRes?.customer?.id) {
        throw new ApiError(
          "Login succeeded, but the session could not be verified.",
          401
        );
      }

      try {
        window.sessionStorage.removeItem("zbl_newly_created_account");
      } catch {
        // Ignore storage errors.
      }

      router.push("/app");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError(
          err.message === "token not avaliable"
            ? "Sign-in succeeded, but your browser did not receive or send the session cookie across origins. Please check backend CORS and SameSite cookie settings."
            : getFriendlyErrorMessage(err)
        );
      } else {
        setError(getFriendlyErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">
            Sign In to ZBL
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Access your simulated PKR account, transactions, and transfers.
          </p>
        </div>

        {isRegistered && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <div className="flex items-start gap-2.5">
              <CheckCircle2Icon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">Account created successfully.</p>
                <p className="mt-0.5 text-xs text-emerald-700">
                  Sign in with your email and password to continue.
                  {newAccountNumber && (
                    <>
                      {" "}
                      Your new account number is{" "}
                      <span className="font-mono font-semibold">
                        {newAccountNumber}
                      </span>
                      .
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {isSessionExpired && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-[#334155]">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <span>
              Your session has expired or is unauthenticated. Please sign in to
              continue.
            </span>
          </div>
        )}

        {isLoggedOut && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-[#334155]">
            <CheckCircle2Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <span>You have signed out of your ZBL banking session.</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#142D4E]"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ayesha@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#142D4E] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#142D4E]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#142D4E] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#142D4E] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Signing In..." : "Sign In"}
            {!submitting && <ArrowRightIcon className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#64748B]">
          <LockIcon className="h-4 w-4 shrink-0 text-[#2563EB]" />
          <span>
            Sessions are secured with an HTTP-only cookie valid for 15 minutes.
          </span>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <ZblLogo href="/" />
          <Link
            href="/signup"
            className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
          >
            New to ZBL? Open an Account
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
              Loading sign in...
            </div>
          }
        >
          <SignInForm />
        </Suspense>
      </main>
    </div>
  );
}
