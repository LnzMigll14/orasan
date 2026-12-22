import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight, RefreshCw, TriangleAlert } from "lucide-react";
import { currencies, type Currency } from "../../data/types";
import { Field, SelectField } from "../../shared/components/form";
import { PageHeader } from "../../shared/components/PageHeader";
import { currencyNames, currencySymbols, formatMoney, parseMoneyInput } from "../../shared/formatMoney";
import { formatClockTime } from "../../shared/time";
import { button, card } from "../../shared/ui";
import { convertMinor, fetchRates, type Rates } from "./rates";

const REFRESH_MS = 60_000;
const rateFormat = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 6 });

/** Live rates while the page is visible. A failed refresh keeps the last rates. */
function useRates() {
  const [latest, setLatest] = useState<{ rates: Rates; updatedAt: string } | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const rates = await fetchRates();
      setLatest({ rates, updatedAt: new Date().toISOString() });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    const refreshIfVisible = () => {
      if (!document.hidden) void refresh();
    };
    void refresh();
    const interval = window.setInterval(refreshIfVisible, REFRESH_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [refresh]);

  return { latest, failed, refresh };
}

export function ConverterPage() {
  const { latest, failed, refresh } = useRates();
  const [amount, setAmount] = useState("1.00");
  const [from, setFrom] = useState<Currency>("USD");
  const [to, setTo] = useState<Currency>("PHP");
  const amountMinor = parseMoneyInput(amount);

  const options = currencies.map((currency) => (
    <option key={currency} value={currency}>
      {currencyNames[currency]}
    </option>
  ));

  return (
    <div className="mx-auto w-full max-w-(--size-content) space-y-5">
      <PageHeader title="Converter" subtitle="See what an amount is worth in another currency." />

      <section aria-label="Currency converter" className={`${card} max-w-2xl space-y-5 p-5`}>
        <Field
          label="Amount"
          prefix={currencySymbols[from]}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          maxLength={15}
          value={amount}
          error={amount.trim() && amountMinor === null ? "Enter an amount, like 1200 or 12.50." : null}
          onChange={(event) => setAmount(event.target.value)}
        />
        <div className="grid items-end gap-2 md:grid-cols-[1fr_auto_1fr]">
          <SelectField label="From" value={from} onChange={(event) => setFrom(event.target.value as Currency)}>
            {options}
          </SelectField>
          <button
            type="button"
            aria-label="Swap currencies"
            className={`${button.icon} justify-self-center`}
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
          >
            <ArrowLeftRight aria-hidden="true" size={18} className="max-md:rotate-90" />
          </button>
          <SelectField label="To" value={to} onChange={(event) => setTo(event.target.value as Currency)}>
            {options}
          </SelectField>
        </div>

        <div className="space-y-2 border-t border-border pt-5">
          {latest && (
            <>
              <output className="block text-display break-words tabular-nums">
                {amountMinor === null ? "–" : formatMoney(convertMinor(amountMinor, from, to, latest.rates), to)}
              </output>
              <p className="text-body text-text-secondary tabular-nums">
                1 {from} = {rateFormat.format(latest.rates[to] / latest.rates[from])} {to} · Updated{" "}
                {formatClockTime(latest.updatedAt)}
              </p>
            </>
          )}
          {!latest && !failed && <p className="text-body text-text-secondary">Loading rates…</p>}
          {failed && (
            <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body text-overdue">
              <p className="flex items-center gap-2">
                <TriangleAlert aria-hidden="true" size={16} className="shrink-0" />
                {latest ? "This rate is out of date. The latest one couldn't be loaded." : "Rates couldn't be loaded. Check your connection."}
              </p>
              <button type="button" onClick={() => void refresh()} className={button.link}>
                <RefreshCw aria-hidden="true" size={14} />
                Try again
              </button>
            </div>
          )}
          <p className="text-label text-text-muted">
            An estimate. Rates come from Coinbase and refresh every minute. Banks, Wise and PayPal use their own rates and fees.
          </p>
        </div>
      </section>
    </div>
  );
}
