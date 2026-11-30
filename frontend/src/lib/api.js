export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || ""
).replace(/\/+$/, "");

/**
 * Custom API error preserving HTTP status code and server payload.
 */
export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const DEFAULT_STATUS_MESSAGES = {
  400: "The request contains invalid or missing details. Please review your input.",
  401: "Your session has expired or you are not signed in. Please sign in again.",
  403: "You do not have permission or an account involved is inactive.",
  404: "The requested customer or account record could not be found.",
  409: "This request conflicts with the current account state (such as insufficient balance or duplicate reference).",
  500: "A server error occurred at ZBL. Please try again in a moment.",
};

/**
 * Maps an HTTP status code and optional server message to a user-friendly message.
 */
export function getFriendlyErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error instanceof ApiError) {
    if (error.message && error.status !== 500) {
      return error.message;
    }
    return DEFAULT_STATUS_MESSAGES[error.status] || error.message || fallback;
  }
  if (error instanceof TypeError) {
    return "Unable to reach the ZBL server. Please check your internet connection or cross-origin configuration.";
  }
  return error?.message || fallback;
}

/**
 * Performs a JSON fetch request against the ZBL backend.
 */
async function request(path, options = {}) {
  const {
    method = "GET",
    body,
    credentials = "include",
    headers = {},
    signal,
  } = options;

  const url = `${API_BASE_URL}${path}`;
  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials,
      cache: "no-store",
      signal,
    });
  } catch (networkError) {
    throw new ApiError(
      "Unable to connect to the ZBL banking server. Please check your connection and try again.",
      0,
      { cause: networkError }
    );
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const serverMessage = payload?.message || payload?.error;
    const message =
      serverMessage ||
      DEFAULT_STATUS_MESSAGES[response.status] ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

/**
 * POST /api/customers/signup
 * Public endpoint. Creates a customer and their first 10-digit account.
 */
export async function signupCustomer({ fullName, email, password }) {
  return request("/api/customers/signup", {
    method: "POST",
    body: { fullName, email, password },
    credentials: "omit",
  });
}

/**
 * POST /api/customers/login
 * Public endpoint that sets the HTTP-only `token` cookie.
 */
export async function loginCustomer({ email, password }) {
  return request("/api/customers/login", {
    method: "POST",
    body: { email, password },
    credentials: "include",
  });
}

/**
 * GET /api/customers/profile
 * Verifies the authenticated HTTP-only cookie session.
 */
export async function getCustomerProfile(signal) {
  return request("/api/customers/profile", {
    method: "GET",
    credentials: "include",
    signal,
  });
}

/**
 * GET /api/accounts/:accountNumber
 * Fetches details for a 10-digit account owned by the authenticated customer.
 */
export async function getAccountDetails(accountNumber, signal) {
  return request(`/api/accounts/${encodeURIComponent(accountNumber)}`, {
    method: "GET",
    credentials: "include",
    signal,
  });
}

/**
 * GET /api/accounts/:accountNumber/transactions
 * Fetches transaction history (newest first) for an owned 10-digit account.
 */
export async function getAccountTransactions(accountNumber, signal) {
  return request(
    `/api/accounts/${encodeURIComponent(accountNumber)}/transactions`,
    {
      method: "GET",
      credentials: "include",
      signal,
    }
  );
}

/**
 * POST /api/transfer
 * Executes an authenticated customer-to-customer transfer.
 */
export async function createTransfer({
  senderAccountNumber,
  receiverAccountNumber,
  amount,
  reference,
}) {
  return request("/api/transfer", {
    method: "POST",
    body: {
      senderAccountNumber,
      receiverAccountNumber,
      amount,
      reference,
    },
    credentials: "include",
  });
}
