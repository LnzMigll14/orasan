/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMoney, parseMoneyInput } from "./formatMoney.ts";

test("each currency has a distinct symbol", () => {
  assert.equal(formatMoney(4820000, "PHP"), "₱48,200.00");
  assert.equal(formatMoney(125000, "USD"), "$1,250.00");
  assert.equal(formatMoney(125000, "AUD"), "A$1,250.00");
  assert.equal(formatMoney(125000, "EUR"), "€1,250.00");
  assert.equal(formatMoney(5, "CHF"), "CHF\u00a00.05");
});

test("pasted euro and pound amounts parse", () => {
  assert.equal(parseMoneyInput("€1,200.50"), 120050);
  assert.equal(parseMoneyInput("£12"), 1200);
  assert.equal(parseMoneyInput("12.505"), null);
});
