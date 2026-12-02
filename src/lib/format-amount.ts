/** "USD 4,218,560" style amount: currency code, grouped digits, fixed decimals (en-US grouping on server and client). */
export function formatAmount(value: number, currency: string, decimals = 0) {
  const n = value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return currency ? `${currency} ${n}` : n;
}
