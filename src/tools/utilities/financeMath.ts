export interface LoanResult {
  emi: number;
  totalPayment: number;
  totalInterest: number;
  yearly: { year: number; interest: number; principal: number; balance: number }[];
}

/** Standard EMI = P*r*(1+r)^n / ((1+r)^n - 1), r = monthly rate. */
export function loanEmi(principal: number, annualRatePct: number, months: number): LoanResult | null {
  if (!(principal > 0) || !(months >= 1) || annualRatePct < 0 || !Number.isInteger(months)) return null;
  const r = annualRatePct / 12 / 100;
  const emi = r === 0 ? principal / months : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  let balance = principal;
  const yearly: LoanResult['yearly'] = [];
  let yi = 0;
  let yp = 0;
  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const prin = emi - interest;
    balance = Math.max(0, balance - prin);
    yi += interest;
    yp += prin;
    if (m % 12 === 0 || m === months) {
      yearly.push({ year: Math.ceil(m / 12), interest: yi, principal: yp, balance: m === months ? 0 : balance });
      yi = 0;
      yp = 0;
    }
  }
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal, yearly };
}

export function simpleInterest(p: number, ratePct: number, years: number) {
  const interest = (p * ratePct * years) / 100;
  return { interest, total: p + interest };
}

/** Compound with n compounding periods per year. */
export function compoundInterest(p: number, ratePct: number, years: number, n: number) {
  const total = p * Math.pow(1 + ratePct / 100 / n, n * years);
  return { interest: total - p, total };
}

/** SIP / recurring deposit future value, deposit at period end (ordinary) or start (due). */
export function sipFutureValue(monthly: number, annualRatePct: number, years: number, atStart = false) {
  const n = Math.round(years * 12);
  const r = annualRatePct / 12 / 100;
  let fv = r === 0 ? monthly * n : (monthly * (Math.pow(1 + r, n) - 1)) / r;
  if (atStart && r !== 0) fv *= 1 + r;
  const invested = monthly * n;
  return { fv, invested, gain: fv - invested };
}

export function roi(initial: number, finalValue: number) {
  if (initial === 0) return null;
  return ((finalValue - initial) / initial) * 100;
}

export function cagr(initial: number, finalValue: number, years: number) {
  if (!(initial > 0) || !(finalValue > 0) || !(years > 0)) return null;
  return (Math.pow(finalValue / initial, 1 / years) - 1) * 100;
}
