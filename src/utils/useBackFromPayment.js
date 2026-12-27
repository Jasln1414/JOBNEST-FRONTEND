import { useEffect, useRef } from 'react';

// The browser's Back button can show the page exactly as it was left, with its buttons still disabled.
const useBackFromPayment = (reset) => {
  const latest = useRef(reset);
  latest.current = reset;

  useEffect(() => {
    const onShow = (event) => { if (event.persisted) latest.current(); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);
};

export default useBackFromPayment;
