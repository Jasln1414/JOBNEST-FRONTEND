// ₹4 LPA, 4 lakh, ₹20,000/month, $20K, $20/hour or a plain amount
export const SALARY = /^([$₹])?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|lpa|l|lakhs?|\/\s*(?:hour|hr|h|month|mo))?$/i;

const RUPEES_PER_DOLLAR = 90; // Rough. Only for comparing and filtering, never shown.

// The amount for one year in dollars, so that any two salaries can be compared.
export const yearlySalary = (salary) => {
  const [, currency, amount, unit = ''] = (salary || '').trim().match(SALARY) || [];
  if (!amount) return 0;
  const number = parseFloat(amount.replace(/,/g, ''));
  const name = unit.toLowerCase().replace(/[/\s]/g, '');
  // A small plain number, such as 8, means lakhs per year, as salaryText shows it.
  const inLakhs = name.startsWith('l') || (!name && !currency && number < 1000);
  let yearly = number;
  if (inLakhs) yearly = number * 100000;
  else if (name.startsWith('h')) yearly = number * 40 * 52;
  else if (name.startsWith('m')) yearly = number * 12;
  else if (name === 'k') yearly = number * 1000;
  const inRupees = currency === '₹' || (inLakhs && currency !== '$');
  return inRupees ? yearly / RUPEES_PER_DOLLAR : yearly;
};

// The same amount in lakhs of rupees, which the job filter uses.
export const yearlyLakhs = (salary) => Math.round((yearlySalary(salary) * RUPEES_PER_DOLLAR) / 1000) / 100;

// "₹20000-₹30000/month" is ["₹20000/month", "₹30000/month"]
export const splitSalary = (range) => {
  const [from = '', to = ''] = (range || '').split('-').map((part) => part.trim());
  const [unit] = to.match(/\/.*$/) || [''];
  return [from && !from.includes('/') ? `${from}${unit}` : from, to];
};
