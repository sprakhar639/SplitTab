const RUPEE_PATTERN = /^\d+(\.\d{1,2})?$/;

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Converts rupees to integer paise.
export function toPaise(value) {
  const text = String(value ?? "").trim();

  if (!RUPEE_PATTERN.test(text)) return null;

  const [rupees, paise = ""] = text.split(".");

  const amountInPaise = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));

  if (!Number.isSafeInteger(amountInPaise)) return null;

  return amountInPaise;
}

// Formats an amount stored in integer paise.
function formatCurrency(amountInPaise) {
  if (!Number.isSafeInteger(amountInPaise)) {
    return "₹0.00";
  }

  return currencyFormatter.format(amountInPaise / 100);
}

export default formatCurrency;

const wholeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

// Compact display used by the app screens: ₹1,240 (no ".00"), but ₹1,240.50
// when there are paise. Takes integer paise like formatCurrency does.
export function formatRupees(amountInPaise) {
  if (!Number.isSafeInteger(amountInPaise)) return "₹0";

  if (amountInPaise % 100 === 0) {
    return wholeFormatter.format(amountInPaise / 100);
  }

  return currencyFormatter.format(amountInPaise / 100);
}

// Signed variant: +₹1,240 / −₹320 / ₹0
export function formatSignedRupees(amountInPaise) {
  if (!Number.isSafeInteger(amountInPaise) || amountInPaise === 0) return "₹0";

  return `${amountInPaise > 0 ? "+" : "−"}${formatRupees(Math.abs(amountInPaise))}`;
}
