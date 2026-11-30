/**
 * Non-sensitive UI state helpers.
 * Never stores JWTs, passwords, or backend secrets.
 * Authentication is enforced exclusively via the backend HTTP-only cookie.
 */

const CUSTOMER_META_KEY = "zbl_customer_meta";
const LOGGED_OUT_FLAG_KEY = "zbl_logged_out";
const ACCOUNT_MAP_PREFIX = "zbl_account_";

function isBrowser() {
  return typeof window !== "undefined";
}

export function setLoggedOutFlag(isLoggedOut) {
  if (!isBrowser()) return;
  try {
    if (isLoggedOut) {
      window.sessionStorage.setItem(LOGGED_OUT_FLAG_KEY, "1");
    } else {
      window.sessionStorage.removeItem(LOGGED_OUT_FLAG_KEY);
    }
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

export function getLoggedOutFlag() {
  if (!isBrowser()) return false;
  try {
    return window.sessionStorage.getItem(LOGGED_OUT_FLAG_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveCustomerMeta(meta) {
  if (!isBrowser() || !meta) return;
  try {
    window.sessionStorage.setItem(
      CUSTOMER_META_KEY,
      JSON.stringify({
        id: meta.id || null,
        name: meta.name || meta.fullName || null,
        email: meta.email || null,
        role: meta.role || null,
      })
    );
  } catch {
    // Ignore storage errors.
  }
}

export function getCustomerMeta() {
  if (!isBrowser()) return null;
  try {
    const raw = window.sessionStorage.getItem(CUSTOMER_META_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearCustomerMeta() {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.removeItem(CUSTOMER_META_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function saveCustomerAccountNumber(customerId, accountNumber) {
  if (!isBrowser() || !customerId || !accountNumber) return;
  try {
    window.localStorage.setItem(
      `${ACCOUNT_MAP_PREFIX}${customerId}`,
      accountNumber
    );
  } catch {
    // Ignore storage errors.
  }
}

export function getCustomerAccountNumber(customerId) {
  if (!isBrowser() || !customerId) return null;
  try {
    return window.localStorage.getItem(`${ACCOUNT_MAP_PREFIX}${customerId}`);
  } catch {
    return null;
  }
}
