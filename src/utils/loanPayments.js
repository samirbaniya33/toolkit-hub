export function monthlyLoanPayment(principal, monthlyRate, months) {
  return monthlyRate === 0
    ? principal / months
    : principal * (monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate)));
}

export function compareLoanPrepayment({ balance, annualRate, months, extra, firstMonth, interval }) {
  const monthlyRate = annualRate / 1200;
  const payment = monthlyLoanPayment(balance, monthlyRate, months);
  const originalInterest = monthlyRate === 0 ? 0 : Math.max(0, payment * months - balance);
  let remaining = balance;
  let interest = 0;
  let payoffMonth = 0;

  for (let month = 1; month <= months; month++) {
    const monthInterest = remaining * monthlyRate;
    const extraDue = month === firstMonth ||
      (interval > 0 && month > firstMonth && (month - firstMonth) % interval === 0);
    interest += monthInterest;
    remaining -= Math.min(remaining, Math.max(0, payment - monthInterest) + (extraDue ? extra : 0));
    payoffMonth = month;
    if (remaining <= balance * Number.EPSILON * 8) break;
  }

  return {
    payment,
    originalInterest,
    interest,
    interestSaved: Math.max(0, originalInterest - interest),
    payoffMonth,
    monthsSaved: months - payoffMonth,
  };
}
