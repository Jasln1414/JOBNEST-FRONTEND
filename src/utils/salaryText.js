// "8-12" is shown as "8 - 12 LPA"; full amounts, such as "$20K-$30K", are shown as they are.
const salaryText = (salary, fallback = 'Not specified') => {
  const text = (salary || '').trim();
  if (!text) return fallback;
  const spaced = text.replace(/\s*-\s*/, ' - ');
  return /[$₹/kl]|\d{4}/i.test(spaced) ? spaced : `${spaced} LPA`;
};

export default salaryText;
