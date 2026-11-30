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
