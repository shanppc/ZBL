const DECIMAL_STRING_REGEX = /^(0|[1-9]\d{0,15})(\.\d{1,2})?$/;
const ACCOUNT_NUMBER_REGEX = /^\d{10}$/;

/**
 * Validates that an account number is a 10-digit string.
 */
export function isValidAccountNumber(value) {
  return typeof value === "string" && ACCOUNT_NUMBER_REGEX.test(value.trim());
}

/**
 * Parses a decimal string or number into sign, integer part, and 2-digit fractional string
 * without floating-point arithmetic.
 */
function splitDecimalParts(value) {
  if (value === null || value === undefined) {
    return { negative: false, intPart: "0", fracPart: "00" };
  }

  const raw = String(value).trim();
  if (!raw) {
    return { negative: false, intPart: "0", fracPart: "00" };
  }

  const negative = raw.startsWith("-");
  const unsigned = negative || raw.startsWith("+") ? raw.slice(1) : raw;
  const match = /^(\d+)(?:\.(\d+))?$/.exec(unsigned);

  if (!match) {
    return { negative: false, intPart: "0", fracPart: "00" };
  }

  const intPart = match[1].replace(/^0+(?=\d)/, "") || "0";
  const rawFrac = match[2] || "";
  const fracPart = rawFrac.padEnd(2, "0").slice(0, 2);

  return { negative, intPart, fracPart };
}

/**
 * Formats a decimal amount with thousand separators and 2 decimal places.
 */
export function formatDecimalAmount(value) {
  const { negative, intPart, fracPart } = splitDecimalParts(value);
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${groupedInt}.${fracPart}`;
}

/**
 * Formats a decimal value as PKR currency (e.g., "PKR 12,500.00").
 */
export function formatPKR(value) {
  return `PKR ${formatDecimalAmount(value)}`;
}

/**
 * Converts a decimal value to BigInt minor units (paisas) for exact comparisons.
 */
export function toMinorUnits(value) {
  const { negative, intPart, fracPart } = splitDecimalParts(value);
  const units = BigInt(intPart) * 100n + BigInt(fracPart);
  return negative ? -units : units;
}

/**
 * Normalizes and validates a transfer amount string against the backend contract.
 * Returns { valid, normalized, error }.
 */
export function validateTransferAmount(rawValue) {
  if (typeof rawValue !== "string") {
    return { valid: false, normalized: "", error: "Amount is required." };
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { valid: false, normalized: "", error: "Amount is required." };
  }

  // Strip leading zeros before integer digits if user typed e.g. "0100"
  const parts = trimmed.split(".");
  if (parts.length > 2) {
    return {
      valid: false,
      normalized: "",
      error: "Enter a valid amount with up to 2 decimal places.",
    };
  }

  const normalizedInt = parts[0].replace(/^0+(?=\d)/, "");
  const normalized = parts.length === 2 ? `${normalizedInt}.${parts[1]}` : normalizedInt;

  if (!DECIMAL_STRING_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized: "",
      error: "Enter a positive amount with up to 2 decimal places (e.g. 1500 or 1500.50).",
    };
  }

  if (toMinorUnits(normalized) <= 0n) {
    return {
      valid: false,
      normalized: "",
      error: "Amount must be greater than PKR 0.00.",
    };
  }

  return { valid: true, normalized, error: "" };
}

/**
 * Formats an ISO timestamp for readable display.
 */
export function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-PK", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Generates a unique idempotency reference for bank transfers.
 */
export function generateTransferReference() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `ZBL-TRF-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
  }
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ZBL-TRF-${timestamp}-${random}`;
}
