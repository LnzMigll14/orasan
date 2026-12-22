/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { currencies } from "../../data/types.ts";
import { convertMinor, parseRates } from "./rates.ts";

const rates = Object.fromEntries(currencies.map((currency) => [currency, "1"]));
const body = (changes: Record<string, unknown> = {}) => ({
  data: { currency: "USD", rates: { ...rates, PHP: "64.2121", EUR: "0.9348", ...changes } },
});

test("converts through the USD rates and rounds to the cent", () => {
  const parsed = parseRates(body());
  assert.equal(convertMinor(100000, "USD", "PHP", parsed), 6421210);
  assert.equal(convertMinor(6421210, "PHP", "USD", parsed), 100000);
  assert.equal(convertMinor(10000, "EUR", "PHP", parsed), 686907);
  assert.equal(convertMinor(999, "EUR", "EUR", parsed), 999);
});

test("rejects a response with a missing or unusable rate", () => {
  for (const bad of [undefined, "0", "-1", "abc", null]) assert.throws(() => parseRates(body({ PHP: bad })));
  assert.throws(() => parseRates({}));
  assert.throws(() => parseRates(null));
});
