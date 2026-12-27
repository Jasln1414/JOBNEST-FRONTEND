const thisYear = new Date().getFullYear();

export const timeRangeOptions = Array.from({ length: thisYear - 2000 + 1 }, (_, index) => {
  const year = thisYear - index;
  return { value: year, label: year.toString() };
});
