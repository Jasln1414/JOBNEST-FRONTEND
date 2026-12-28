import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import SmallWindow from './SmallWindow';
import showStripeForm from '../../utils/stripeForm';

// A small window with the plan on top and Stripe's payment form below. After paying, Stripe reloads the page.
function PaymentBox({ payment, onClose }) {
  const form = useRef(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    setState('loading');
    return showStripeForm(form.current, payment, () => setState('ready'), () => setState('failed'));
  }, [payment]);

  return (
    <SmallWindow label="Payment" onClose={onClose}>
      {state === 'loading' && <p className="payment-box__note" role="status">Opening the secure payment form...</p>}
      {state === 'failed' && (
        <p className="payment-box__note" role="alert">
          The payment form could not be opened. Nothing was charged. Check your internet or ad blocker and try again.
        </p>
      )}
      <div ref={form} className="payment-box__form" hidden={state === 'failed'} />
    </SmallWindow>
  );
}

PaymentBox.propTypes = {
  payment: PropTypes.shape({ client_secret: PropTypes.string, publishable_key: PropTypes.string }).isRequired,
  onClose: PropTypes.func.isRequired,
};

export default PaymentBox;
