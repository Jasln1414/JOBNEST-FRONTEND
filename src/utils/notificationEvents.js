import { useEffect, useRef } from 'react';

const EVENT = 'worknest:notification';

export const announceNotification = () => window.dispatchEvent(new Event(EVENT));

// Runs the callback when the bell receives something new, so an open page can refresh itself.
export const useOnNotification = (callback) => {
  const latest = useRef(callback);
  latest.current = callback;
  useEffect(() => {
    const run = () => latest.current();
    window.addEventListener(EVENT, run);
    return () => window.removeEventListener(EVENT, run);
  }, []);
};
