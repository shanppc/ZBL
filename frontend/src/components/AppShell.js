"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowLeftRightIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  ReceiptTextIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  UserIcon,
  WalletIcon,
  XIcon,
} from "@/components/Icons";
import ZblLogo from "@/components/ZblLogo";
import {
  ApiError,
  getAccountDetails,
  getCustomerProfile,
  getFriendlyErrorMessage,
} from "@/lib/api";
import {
  clearCustomerMeta,
  getCustomerAccountNumber,
  getCustomerMeta,
  getLoggedOutFlag,
  saveCustomerAccountNumber,
  setLoggedOutFlag,
} from "@/lib/session";

const BankSessionContext = createContext(null);

export function useBankSession() {
  const ctx = useContext(BankSessionContext);
  if (!ctx) {
    throw new Error("useBankSession must be used inside AppShell.");
  }
  return ctx;
}

const NAV_ITEMS = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/app/accounts", label: "Accounts", icon: WalletIcon },
  { href: "/app/transactions", label: "Transactions", icon: ReceiptTextIcon },
  { href: "/app/transfer", label: "Transfer", icon: ArrowLeftRightIcon },
  { href: "/app/profile", label: "Profile", icon: UserIcon },
];

export default function AppShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sessionState, setSessionState] = useState("loading"); // loading | authenticated | error
  const [sessionError, setSessionError] = useState("");

  const [profile, setProfile] = useState(null);
  const [customerMeta, setCustomerMeta] = useState(null);
  const [accountNumber, setAccountNumber] = useState(null);
  const [account, setAccount] = useState(null);
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountError, setAccountError] = useState("");

  const handleSessionInvalid = useCallback(() => {
    clearCustomerMeta();
    setProfile(null);
    setAccount(null);
    setAccountNumber(null);
    router.replace("/signin?sessionExpired=1");
  }, [router]);

  const loadAccount = useCallback(
    async (accNum) => {
      if (!accNum) return null;
      setAccountLoading(true);
      setAccountError("");
      try {
        const res = await getAccountDetails(accNum);
        const accountData = res?.data || null;
        setAccount(accountData);
        return accountData;
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          handleSessionInvalid();
          return null;
        }
        setAccountError(getFriendlyErrorMessage(err));
        throw err;
      } finally {
        setAccountLoading(false);
      }
    },
    [handleSessionInvalid]
  );

  const verifySession = useCallback(async () => {
    if (getLoggedOutFlag()) {
      router.replace("/signin");
      return;
    }

    setSessionState("loading");
    setSessionError("");

    try {
      const profileRes = await getCustomerProfile();
      const verifiedCustomer = profileRes?.customer;

      if (!verifiedCustomer?.id) {
        handleSessionInvalid();
        return;
      }

      setProfile(verifiedCustomer);
      const meta = getCustomerMeta();
      setCustomerMeta(meta?.id === verifiedCustomer.id ? meta : null);
      setSessionState("authenticated");

      const savedAcc = getCustomerAccountNumber(verifiedCustomer.id);
      if (savedAcc) {
        setAccountNumber(savedAcc);
        try {
          await loadAccount(savedAcc);
        } catch {
          // Account error state is already set inside loadAccount.
        }
      }
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        handleSessionInvalid();
        return;
      }
      setSessionError(getFriendlyErrorMessage(err));
      setSessionState("error");
    }
  }, [handleSessionInvalid, loadAccount, router]);

  useEffect(() => {
    if (getLoggedOutFlag()) {
      router.replace("/signin");
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    getCustomerProfile(controller.signal)
      .then((profileRes) => {
        if (cancelled) return;
        const verifiedCustomer = profileRes?.customer;

        if (!verifiedCustomer?.id) {
          handleSessionInvalid();
          return;
        }

        setProfile(verifiedCustomer);
        const meta = getCustomerMeta();
        setCustomerMeta(meta?.id === verifiedCustomer.id ? meta : null);
        setSessionState("authenticated");

        const savedAcc = getCustomerAccountNumber(verifiedCustomer.id);
        if (!savedAcc) return;

        setAccountNumber(savedAcc);
        setAccountLoading(true);
        setAccountError("");

        getAccountDetails(savedAcc, controller.signal)
          .then((res) => {
            if (cancelled) return;
            setAccount(res?.data || null);
          })
          .catch((err) => {
            if (cancelled || err?.name === "AbortError") return;
            if (
              err instanceof ApiError &&
              (err.status === 401 || err.status === 403)
            ) {
              handleSessionInvalid();
              return;
            }
            setAccountError(getFriendlyErrorMessage(err));
          })
          .finally(() => {
            if (!cancelled) {
              setAccountLoading(false);
            }
          });
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          handleSessionInvalid();
          return;
        }
        setSessionError(getFriendlyErrorMessage(err));
        setSessionState("error");
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [handleSessionInvalid, router]);

  const linkAccountNumber = useCallback(
    async (accNum) => {
      const accountData = await loadAccount(accNum);
      if (accountData && profile?.id) {
        saveCustomerAccountNumber(profile.id, accountData.accountNumber);
        setAccountNumber(accountData.accountNumber);
      }
      return accountData;
    },
    [loadAccount, profile]
  );

  const refreshAccount = useCallback(async () => {
    if (!accountNumber) return null;
    try {
      return await loadAccount(accountNumber);
    } catch {
      return null;
    }
  }, [accountNumber, loadAccount]);

  const logout = useCallback(() => {
    clearCustomerMeta();
    setLoggedOutFlag(true);
    setProfile(null);
    setCustomerMeta(null);
    setAccount(null);
    setAccountNumber(null);
    router.push("/signin?loggedOut=1");
  }, [router]);

  const displayName = customerMeta?.name || "ZBL Customer";

  const contextValue = useMemo(
    () => ({
      profile,
      customerMeta,
      displayName,
      accountNumber,
      account,
      accountLoading,
      accountError,
      refreshAccount,
      linkAccountNumber,
      handleSessionInvalid,
      logout,
    }),
    [
      profile,
      customerMeta,
      displayName,
      accountNumber,
      account,
      accountLoading,
      accountError,
      refreshAccount,
      linkAccountNumber,
      handleSessionInvalid,
      logout,
    ]
  );

  if (sessionState === "loading") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4">
        <ZblLogo href={null} />
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 shadow-xs">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#2563EB] border-t-transparent" />
          <span className="text-sm font-medium text-[#334155]">
            Verifying your ZBL banking session...
          </span>
        </div>
      </div>
    );
  }

  if (sessionState === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-xs sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertCircleIcon className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-semibold text-[#142D4E]">
            Unable to Verify Session
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">{sessionError}</p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={verifySession}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] cursor-pointer"
            >
              <RefreshCwIcon className="h-4 w-4" />
              Retry
            </button>
            <Link
              href="/signin"
              className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155] transition hover:bg-slate-50"
            >
              Go to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#142D4E] px-4 py-6 text-white">
      <div>
        <div className="px-2">
          <ZblLogo href="/app" variant="dark" />
        </div>

        <nav className="mt-8 space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/app"
                ? pathname === "/app"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4 border-t border-white/15 pt-4">
        <div className="rounded-xl bg-white/10 px-3.5 py-3 text-xs">
          <div className="flex items-center gap-2 font-medium text-slate-100">
            <ShieldCheckIcon className="h-4 w-4 text-blue-300" />
            <span>HTTP-Only Session</span>
          </div>
          <p className="mt-1 text-slate-300 leading-relaxed">
            Signed in as{" "}
            <span className="font-medium text-white">{displayName}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <LogOutIcon className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <BankSessionContext.Provider value={contextValue}>
      <div className="min-h-screen bg-[#F8FAFC] lg:flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
          {SidebarContent}
        </aside>

        {/* Mobile Slide-Over Navigation */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-[#142D4E]/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
              <div className="relative h-full">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="absolute right-3 top-5 rounded-lg p-1.5 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <XIcon className="h-5 w-5" />
                </button>
                {SidebarContent}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] p-2 text-[#334155] hover:bg-slate-50 lg:hidden cursor-pointer"
                >
                  <MenuIcon className="h-5 w-5" />
                </button>
                <div className="lg:hidden">
                  <ZblLogo href="/app" showSubtitle={false} />
                </div>
                <div className="hidden lg:flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="font-semibold text-[#142D4E]">
                    Zeeshan Bank Limited
                  </span>
                  <span>•</span>
                  <span>PKR Digital Banking</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {accountNumber && (
                  <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs">
                    <span className="text-[#64748B]">Account</span>
                    <span className="font-mono font-semibold text-[#142D4E]">
                      {accountNumber}
                    </span>
                  </div>
                )}
                <Link
                  href="/app/profile"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition hover:bg-slate-50"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span className="max-w-[120px] truncate">{displayName}</span>
                </Link>
              </div>
            </div>
          </header>

          <main className="flex-1">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </BankSessionContext.Provider>
  );
}
