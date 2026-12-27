import React, { useEffect, useState } from 'react';
import { MailWarning, X } from 'lucide-react';
import { LOCAL_CODE_EVENT } from '../../utils/localCode';

const VISIBLE_FOR = 10 * 60 * 1000; // as long as the code works

// Shows the one-time code when this copy of the site cannot send emails yet.
function LocalCodeNotice() {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const show = (event) => setNotice(event.detail);
    window.addEventListener(LOCAL_CODE_EVENT, show);
    return () => window.removeEventListener(LOCAL_CODE_EVENT, show);
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), VISIBLE_FOR);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!notice) return null;
  return (
    <div className="wn-code-notice" role="status">
      <MailWarning size={24} aria-hidden="true" />
      <p>
        Test mode: no email was sent. The code for {notice.email} is <strong>{notice.code}</strong>
      </p>
      <button type="button" onClick={() => setNotice(null)} aria-label="Hide the code"><X size={18} /></button>
    </div>
  );
}

export default LocalCodeNotice;
