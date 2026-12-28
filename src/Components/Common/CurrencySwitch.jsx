import React, { useState } from 'react';
import PropTypes from 'prop-types';

const KEY = 'worknest-currency';
const CURRENCIES = [['INR', '₹', 'Pay in rupees'], ['USD', '$', 'Pay in dollars']];

// The currency the user pays in. The browser remembers it.
export const useCurrency = () => {
  const [currency, setCurrency] = useState(localStorage.getItem(KEY) === 'USD' ? 'USD' : 'INR');
  const choose = (next) => {
    localStorage.setItem(KEY, next);
    setCurrency(next);
  };
  return [currency, choose];
};

function CurrencySwitch({ value, onChange, disabled = false }) {
  return (
    <div className="currency-switch" role="group" aria-label="Currency">
      {CURRENCIES.map(([code, sign, label]) => (
        <button key={code} type="button" aria-pressed={value === code} aria-label={label} title={label} disabled={disabled} onClick={() => onChange(code)}>
          {sign} {code}
        </button>
      ))}
    </div>
  );
}

CurrencySwitch.propTypes = {
  value: PropTypes.oneOf(['INR', 'USD']).isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

export default CurrencySwitch;
