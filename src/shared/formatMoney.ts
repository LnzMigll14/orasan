import type { Currency } from "../data/types";

const amountFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const currencySymbols: Record<Currency, string> = {
  PHP: "₱",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AUD: "A$",
  CAD: "C$",
  NZD: "NZ$",
  SGD: "S$",
  HKD: "HK$",
  AED: "AED",
  CHF: "CHF",
};
export const currencyNames: Record<Currency, string> = {
  PHP: "PHP — Philippine peso",
  USD: "USD — US dollar",
  EUR: "EUR — Euro",
  GBP: "GBP — British pound",
  AUD: "AUD — Australian dollar",
  CAD: "CAD — Canadian dollar",
  NZD: "NZD — New Zealand dollar",
  SGD: "SGD — Singapore dollar",
  HKD: "HKD — Hong Kong dollar",
  AED: "AED — UAE dirham",
  CHF: "CHF — Swiss franc",
};

/** Formats an amount in hundredths (centavos, cents) with its currency symbol. */
export function formatMoney(amountMinor: number, currency: Currency) {
  const symbol = currencySymbols[currency];
  // Letter codes need a (non-breaking) space before the number: "CHF 12.00".
  return `${symbol}${/\w$/.test(symbol) ? "\u00a0" : ""}${amountFormat.format(amountMinor / 100)}`;
}

/** "1,200.50" → 120050. Returns null when the text isn't a valid amount with up to 2 decimals. */
export function parseMoneyInput(text: string) {
  const cleaned = text.replace(/[,\s₱$€£]/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const [whole = "0", fraction = ""] = cleaned.split(".");
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(minor) ? minor : null;
}

/** 120050 → "1200.50" for prefilling an input. */
export function toMoneyInput(amountMinor: number) {
  return (amountMinor / 100).toFixed(2);
}
