// The same maths as PurchaseOrderLine.java and SalesOrderLine.java, to show the totals while the user types.
// Only a preview: the backend calculates again and its totals are the real ones.
//
// Whole numbers (BigInt), because 0.1 + 0.2 is not exactly 0.3 with normal numbers:
// 2.5 is stored as 2500 thousandths.

export interface LineInput {
  quantity: number;
  unitPrice: number;
  taxRate: number; // 19 = 19%
  discountRate?: number; // 10 = 10%, only on a sale
}

export interface Totals {
  subtotal: number;
  tax: number;
  total: number;
}

export function lineTotals(line: LineInput): Totals {
  // 10% discount = the customer pays 90%
  const toPay = 10_000n - scaled(line.discountRate ?? 0, 2);
  const price = scaled(line.quantity, 3) * scaled(line.unitPrice, 3);
  const subtotal = divideHalfUp(price * toPay, 10_000_000n);
  const tax = divideHalfUp(subtotal * scaled(line.taxRate, 2), 10_000n);
  return toTotals(subtotal, tax);
}

// each line is already rounded, so the order is the sum of what we see on the lines
export function orderTotals(lines: LineInput[]): Totals {
  const all = lines.map(lineTotals);
  const sum = (values: number[]) => values.reduce((total, v) => total + scaled(v, 3), 0n);
  return toTotals(sum(all.map((t) => t.subtotal)), sum(all.map((t) => t.tax)));
}

// A part of an invoice: what is credited after - what was credited before, like
// CustomerInvoiceLine.java. So several small credit notes give exactly the line.
export function creditTotals(lines: (LineInput & { creditedQty: number })[]): Totals {
  const before = orderTotals(lines.map((line) => ({ ...line, quantity: line.creditedQty })));
  const after = orderTotals(
    lines.map((line) => ({ ...line, quantity: line.creditedQty + line.quantity })),
  );
  return toTotals(
    scaled(after.subtotal, 3) - scaled(before.subtotal, 3),
    scaled(after.tax, 3) - scaled(before.tax, 3),
  );
}

function toTotals(subtotal: bigint, tax: bigint): Totals {
  return {
    subtotal: Number(subtotal) / 1000,
    tax: Number(tax) / 1000,
    total: Number(subtotal + tax) / 1000,
  };
}

function scaled(value: number, decimals: number): bigint {
  return BigInt(Math.round(value * 10 ** decimals));
}

// only for numbers >= 0
function divideHalfUp(value: bigint, by: bigint): bigint {
  return (value + by / 2n) / by;
}
