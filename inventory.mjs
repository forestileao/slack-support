export function exportInventory(rows) {
  const entries = rows
    .filter(({ quantity }) => quantity)
    .map(({ sku, quantity }) => `${sku},${quantity}`);

  return ["sku,quantity", ...entries].join("\n");
}
