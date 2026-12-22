import { currencies, type Currency } from "../../data/types.ts";

/** Units of each currency per 1 USD. */
export type Rates = Record<Currency, number>;

// shortcut: free feed with no published limits or uptime promise, move to a paid feed behind an API route if it becomes unreliable.
const RATES_URL = "https://api.coinbase.com/v2/exchange-rates?currency=USD";

export async function fetchRates(): Promise<Rates> {
  const response = await fetch(RATES_URL, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Rates request failed (${response.status})`);
  return parseRates(await response.json());
}

/** Reads the feed's response. Throws unless every currency has a usable rate. */
export function parseRates(body: unknown): Rates {
  const raw = (body as { data?: { rates?: Record<string, unknown> } } | null)?.data?.rates;
  return Object.fromEntries(
    currencies.map((currency) => {
      const rate = Number(raw?.[currency]);
      if (!Number.isFinite(rate) || rate <= 0) throw new Error(`No usable rate for ${currency}`);
      return [currency, rate];
    }),
  ) as Rates;
}

export function convertMinor(amountMinor: number, from: Currency, to: Currency, rates: Rates) {
  return Math.round(amountMinor * (rates[to] / rates[from]));
}
