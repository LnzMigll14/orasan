# Currency converter and more currencies

Approved in chat on 22 Dec 2026.

**Why:** not every client pays in USD. Users bill each client in the client's own money and still want to know what it is worth in pesos.

## Design

- **Currencies:** PHP, USD, EUR, GBP, AUD, CAD, NZD, SGD, HKD, AED, CHF, for clients, invoices and the converter. Symbols stay distinct (A$, C$, HK$).
- **Payment methods:** a method stored as PHP shows on PHP invoices. Wise, PayPal and Payoneer (stored as USD) show on every non-peso invoice. Stored data does not change, so no migration.
- **Converter page** at `/converter`, linked in the sidebar: amount, from, to, swap, result, the rate, and when it was updated. Results are labelled as estimates.
- **Rates:** Coinbase's public `v2/exchange-rates` feed, fetched when the page opens and every 60 seconds while it is open and visible.
- **Failure:** keep the last rate with its time and say it is out of date. With no rate at all, show an error and a retry button.

**Not included:** peso totals on the Dashboard (currencies are still never added together), saving a rate on an invoice, and JPY/KRW (the app stores amounts in hundredths; these have no cents).

## Approaches

1. **Coinbase from the browser (chosen):** refreshes about every minute, no key, no server code. The limits are not published.
2. **ExchangeRate-API or Frankfurter:** free, but daily, so not real time.
3. **Paid feed behind an API route:** has a contract, but needs a key, a bill and server code. Move here if the free feed becomes unreliable.

## Plan

1. `types.ts`, `formatMoney.ts`, `validate.ts`: the currency list, names, symbols and formats.
2. `selectors.ts` `paysIn(method, currency)`: used by the invoice document and the mark-as-paid dialog.
3. `src/features/converter/rates.ts` (fetch, parse, convert) and `ConverterPage.tsx`; route, sidebar link and tab title.
4. Allow `https://api.coinbase.com` in `connect-src`, in both `vercel.json` and `public/_headers`.
5. Update copy that says only PHP and USD.
6. `npm test`, `npm run build`, then check the production preview in the browser.
