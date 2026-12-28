import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import logo from '../../assets/logo.svg';

// The small WorkNest window for payments and the plan
function SmallWindow({ label, onClose, children }) {
  const box = useRef(null);

  useEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={box} className="payment-box" aria-label={label} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="payment-box__head">
        <img src={logo} alt="" /> WorkNest
        <button type="button" onClick={onClose} aria-label={`Close ${label.toLowerCase()}`}><X size={19} /></button>
      </div>
      {children}
    </dialog>
  );
}

SmallWindow.propTypes = { label: PropTypes.string.isRequired, onClose: PropTypes.func.isRequired, children: PropTypes.node.isRequired };

export default SmallWindow;
