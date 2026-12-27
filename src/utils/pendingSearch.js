const KEY = 'wn_pending_search';

// Keeps a search typed on the home page until the job page can run it.
export const rememberSearch = ({ keyword, location }) => {
  if (keyword.trim() || location.trim()) sessionStorage.setItem(KEY, JSON.stringify({ keyword, location }));
  else sessionStorage.removeItem(KEY);
};

export const takeSearch = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  } finally {
    sessionStorage.removeItem(KEY);
  }
};
