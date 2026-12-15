import { exportInventory } from "./inventory.mjs";

const inventory = [
  { sku: "COFFEE", quantity: 4 },
  { sku: "TEA", quantity: 0 },
  { sku: "COCOA", quantity: 2 },
];

console.log(exportInventory(inventory));
