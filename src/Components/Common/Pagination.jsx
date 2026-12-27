import React from 'react';
import './Pagination.css';

// First, last and the pages around the current one: 1 … 4 5 6 … 20
const visiblePages = (current, total) => {
  const pages = [];
  for (let page = 1; page <= total; page++) {
    if (page === 1 || page === total || Math.abs(page - current) <= 1) {
      pages.push(page);
    } else if (pages[pages.length - 1] !== null) {
      pages.push(null);
    }
  }
  return pages;
};

function Pagination({ currentPage, totalPages, onPageChange, from, to, total }) {
  if (!(totalPages > 1)) return null;

  return (
    <nav className="wn-pagination" aria-label="Pages">
      {total > 0 && (
        <span className="wn-pagination__summary">
          Showing {from}–{to} of {total}
        </span>
      )}
      <ul className="wn-pagination__pages">
        <li>
          <button
            type="button"
            className="wn-pagination__button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            ‹
          </button>
        </li>
        {visiblePages(currentPage, totalPages).map((page, index) =>
          page === null ? (
            <li key={`gap-${index}`} className="wn-pagination__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={page}>
              <button
                type="button"
                className={`wn-pagination__button ${page === currentPage ? 'is-current' : ''}`}
                onClick={() => onPageChange(page)}
                aria-label={`Page ${page}`}
                aria-current={page === currentPage ? 'page' : undefined}
              >
                {page}
              </button>
            </li>
          )
        )}
        <li>
          <button
            type="button"
            className="wn-pagination__button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            ›
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination;
