const calculateTotal = ({ qty, days, rate }) => {
  const q = Number(qty) || 0;
  const d = Number(days) || 0;
  const r = Number(rate) || 0;

  if (r <= 0) return 0;

  if (q > 0 && d > 0) return q * d * r;
  if (q > 0) return q * r;
  if (d > 0) return d * r;

  return r;
};

const applyCalculations = (event) => {
  event.items.forEach((item) => {
    item.total = calculateTotal({
      qty: item.qty,
      days: item.days,
      rate: item.rate,
    });
  });

  const itemsTotal = event.items.reduce(
    (sum, item) => sum + (Number(item.total) || 0),
    0,
  );

  // const cateringTotal = event.catering.reduce((sum, c) => {
  //   const amount = Number(c.amount) || 0;
  //   const pax = c.pax === undefined || c.pax === null ? 1 : Number(c.pax);

  //   if (c.amountType === "perPerson") {
  //     return sum + amount * pax;
  //   }

  //   return sum + amount;
  // }, 0);

  // CATERING
  const cateringTotal = event.catering.reduce((sum, c) => {
    const amount = Number(c.amount) || 0;
    const pax = c.pax === undefined || c.pax === null ? 1 : Number(c.pax);

    const total = c.amountType === "perPerson" ? amount * pax : amount;

    c.total = total; // ✅ store per catering total

    return sum + total;
  }, 0);

  // console.log("cateringTotal", cateringTotal);
  const extraTotal = event.extraExpenses.reduce(
    (sum, exp) => sum + (Number(exp.amount) || 0),
    0,
  );
  // console.log("extraTotal", extraTotal);

  const total =
    (Number(itemsTotal) || 0) +
    (Number(cateringTotal) || 0) +
    (Number(extraTotal) || 0);
  event.cateringTotal = cateringTotal;
  event.total = total;
  if (event.payment) {
    event.payment.total = total;
    event.payment.balance = total - (Number(event.payment.advance) || 0);

    if (event.payment.balance <= 0) event.payment.status = "paid";
    else if (event.payment.advance > 0) event.payment.status = "partial";
    else event.payment.status = "pending";
  }
  // console.log("total", total);
};

export default applyCalculations;
