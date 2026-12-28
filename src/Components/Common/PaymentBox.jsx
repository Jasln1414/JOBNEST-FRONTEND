import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import logo from '../../assets/logo.svg';
import showStripeForm from '../../utils/stripeForm';

// A small window with the plan on top and Stripe's payment form below. After paying, Stripe reloads the page.
function PaymentBox({ payment, onClose }) {
  const box = useRef(null);
  const form = useRef(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    const remove = showStripeForm(form.current, payment, () => setState('ready'), () => setState('failed'));
    return () => { remove(); dialog.close(); };
  }, [payment]);

  return (
    <dialog ref={box} className="payment-box" aria-label="Payment" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="payment-box__head">
        <img src={logo} alt="" /> WorkNest
        <button type="button" onClick={onClose} aria-label="Close payment"><X size={19} /></button>
      </div>
      {state === 'loading' && <p className="payment-box__note" role="status">Opening the secure payment form...</p>}
      {state === 'failed' && (
        <p className="payment-box__note" role="alert">
          The payment form could not be opened. Nothing was charged. Check your internet or ad blocker and try again.
        </p>
      )}
      <div ref={form} className="payment-box__form" hidden={state === 'failed'} />
    </dialog>
  );
}

PaymentBox.propTypes = {
  payment: PropTypes.shape({ client_secret: PropTypes.string, publishable_key: PropTypes.string }).isRequired,
  onClose: PropTypes.func.isRequired,
};

export default PaymentBox;
