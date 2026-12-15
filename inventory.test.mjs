import assert from "node:assert/strict";
import test from "node:test";
import { exportInventory } from "./inventory.mjs";

test("exports in-stock products in input order", () => {
  const rows = [
    { sku: "COFFEE", quantity: 4 },
    { sku: "COCOA", quantity: 2 },
  ];

  assert.equal(exportInventory(rows), "sku,quantity\nCOFFEE,4\nCOCOA,2");
});
