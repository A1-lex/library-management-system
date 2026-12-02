import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    const due = new Date('2026-01-10');
    expect(calculateFine(due, new Date('2026-01-10'))).toBe(0);
  });

  it('returns 0 when returned early', () => {
    const due = new Date('2026-01-10');
    expect(calculateFine(due, new Date('2026-01-08'))).toBe(0);
  });

  it('charges for each day late', () => {
    const due = new Date('2026-01-10');
    expect(calculateFine(due, new Date('2026-01-13'))).toBe(30);
  });

  it('uses a custom rate', () => {
    const due = new Date('2026-01-10');
    expect(calculateFine(due, new Date('2026-01-12'), 5)).toBe(10);
  });
});