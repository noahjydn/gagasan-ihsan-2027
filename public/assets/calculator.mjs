export const rules = {
  quantity: { max: 10000, decimals: 0 },
  price: { max: 1000, decimals: 2 },
  sessions: { max: 31, decimals: 0 },
  months: { max: 12, decimals: 0 },
  reserve: { max: 100, decimals: 2 },
};

export function calculate(input) {
  const values = {};
  const errors = [];
  for (const [name, { max, decimals }] of Object.entries(rules)) {
    const value = String(input[name] ?? '').trim();
    const pattern = decimals === 0 ? /^\d+$/ : /^\d+(?:[.,]\d{1,2})?$/;
    const parsed = Number(value.replace(',', '.'));
    if (!pattern.test(value) || !Number.isFinite(parsed) || parsed > max) {
      errors.push(name);
    } else {
      values[name] = parsed;
    }
  }

  if (errors.length) return { errors };
  const perSession = values.quantity * Math.round(values.price * 100);
  const monthly = perSession * values.sessions;
  const operating = monthly * values.months;
  const reserve = Math.round(operating * Math.round(values.reserve * 100) / 10000);
  return { perSession, monthly, operating, reserve, total: operating + reserve, errors };
}
