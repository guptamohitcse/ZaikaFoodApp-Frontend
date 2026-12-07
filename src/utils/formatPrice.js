const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return inrFormatter.format(0);
  return inrFormatter.format(num);
}
