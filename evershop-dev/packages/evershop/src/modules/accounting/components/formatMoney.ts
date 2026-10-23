const formatter = new Intl.NumberFormat('en-PH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatMoney(value: number | null | undefined): string {
  return formatter.format(Number(value ?? 0));
}

export function formatSignedMoney(value: number | null | undefined): string {
  const n = Number(value ?? 0);
  return n < 0 ? `(${formatter.format(Math.abs(n))})` : formatter.format(n);
}
