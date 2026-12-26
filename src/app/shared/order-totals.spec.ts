import { creditTotals, lineTotals, orderTotals } from './order-totals';

// The backend is right about money: these results must be the same as its Java code
describe('order totals', () => {
  it('counts a line with its tax', () => {
    expect(lineTotals({ quantity: 2.5, unitPrice: 10, taxRate: 19 })).toEqual({
      subtotal: 25,
      tax: 4.75,
      total: 29.75,
    });
  });

  it('takes the discount off before the tax', () => {
    const line = { quantity: 1, unitPrice: 200, taxRate: 19, discountRate: 10 };
    expect(lineTotals(line)).toEqual({ subtotal: 180, tax: 34.2, total: 214.2 });
  });

  it('rounds half up to 3 decimals', () => {
    // 0.5 x 0.001 = 0.0005 -> 0.001, and 0.333 x 0.001 = 0.000333 -> 0
    expect(lineTotals({ quantity: 0.5, unitPrice: 0.001, taxRate: 0 }).subtotal).toBe(0.001);
    expect(lineTotals({ quantity: 0.333, unitPrice: 0.001, taxRate: 0 }).subtotal).toBe(0);
  });

  it('adds the lines exactly: 0.1 + 0.2 is 0.3', () => {
    const line = (unitPrice: number) => ({ quantity: 1, unitPrice, taxRate: 0 });
    expect(orderTotals([line(0.1), line(0.2)]).total).toBe(0.3);
    expect(orderTotals([])).toEqual({ subtotal: 0, tax: 0, total: 0 });
  });

  it('adds lines that are already rounded', () => {
    const line = { quantity: 0.5, unitPrice: 0.001, taxRate: 0 };
    // 0.001 + 0.001, not 0.0005 + 0.0005
    expect(orderTotals([line, line]).total).toBe(0.002);
  });

  it('gives back exactly the invoice line with several small credit notes', () => {
    const line = { unitPrice: 0.335, taxRate: 19, discountRate: 5 };
    const whole = lineTotals({ ...line, quantity: 3 });
    const parts = [0, 1, 2].map((creditedQty) =>
      creditTotals([{ ...line, quantity: 1, creditedQty }]),
    );
    const sum = (key: 'subtotal' | 'tax') =>
      parts.reduce((total, part) => total + Math.round(part[key] * 1000), 0) / 1000;
    expect(sum('subtotal')).toBe(whole.subtotal);
    expect(sum('tax')).toBe(whole.tax);
  });
});
