import { useState } from 'react';

// Splits a loaded list into pages. Spread `pager` into <Pagination />.
const usePagination = (items, pageSize) => {
  const [page, setPage] = useState(1);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  // The list can get shorter (search, delete) while a later page is open.
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    pageItems: items.slice(start, start + pageSize),
    setPage,
    pager: {
      currentPage,
      totalPages,
      onPageChange: setPage,
      from: total ? start + 1 : 0,
      to: Math.min(start + pageSize, total),
      total,
    },
  };
};

export default usePagination;
