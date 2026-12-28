export const UNLIMITED_JOBS = 9999; // the backend's value for "no limit"

export const rupees = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2,
  }).format(amount || 0);

export const jobsText = (limit) => (limit === UNLIMITED_JOBS ? 'Unlimited jobs' : `${limit} ${limit === 1 ? 'job' : 'jobs'}`);

export const money = ({ amount, currency }) => new Intl.NumberFormat(undefined, {
  style: 'currency', currency, minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
}).format(amount);

export const longDate = (value) => new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

export const checksText = (checks) => (checks === UNLIMITED_JOBS ? 'Unlimited' : checks);
