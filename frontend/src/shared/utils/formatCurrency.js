const RUPEE_PATTERN = /^\d+(\.\d{1,2})?$/;

export function toPaise(value) {
  const text = String(value ?? "").trim();

  if (!RUPEE_PATTERN.test(text)) return null;

  const [rupees, paise = ""] = text.split(".");

  const amountInPaise = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));

  if (!Number.isSafeInteger(amountInPaise)) return null;

  return amountInPaise;
}
