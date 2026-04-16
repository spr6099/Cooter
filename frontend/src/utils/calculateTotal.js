export const calculateTotal = ({ qty, days, rate }) => {
  const q = Number(qty) || 0;
  const d = Number(days) || 0;
  const r = Number(rate) || 0;

  if (r <= 0) return 0;

  if (q > 0 && d > 0) return q * d * r;
  if (q > 0) return q * r;
  if (d > 0) return d * r;

  return r;
};