import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import axios from '../../Api/apiClient';
import { API_URL } from '../../Api/config';
import { longDate, money } from '../../utils/planText';
import SmallWindow from './SmallWindow';

const URL = `${API_URL}/api/careers/plan/manage/`;
const BILL = { paid: 'Paid', refunded: 'Refunded', open: 'Not paid', void: 'Cancelled', uncollectible: 'Not paid' };

// The candidate's plan: when it ends, and the payments
function ManagePlan({ plan, onClose }) {
  const [bills, setBills] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let shown = true;
    axios.get(URL)
      .then(({ data }) => { if (shown) setBills(data.bills); })
      .catch((reason) => { if (shown) setError(reason.response?.data?.message || 'This did not work. Please try again.'); });
    return () => { shown = false; };
  }, []);

  return (
    <SmallWindow label="Your plan" onClose={onClose}>
      <div className="manage-plan">
        <section className="manage-plan__top">
          <p>WorkNest {plan.plan}</p>
          {plan.ends && <strong>{longDate(plan.ends)}</strong>}
          <p>{plan.renews ? 'Your plan renews on this day.' : 'Your plan ends by itself on this day. Nothing more is charged. You can choose your next plan after that.'}</p>
        </section>
        {error && <p className="manage-plan__error" role="alert">{error}</p>}
        <section>
          <h3>Payments</h3>
          {!bills && !error && <p>Loading...</p>}
          {bills?.length === 0 && <p>No payments yet.</p>}
          <ul className="manage-plan__bills">
            {bills?.map((bill) => (
              <li key={bill.id}>
                <span>{longDate(bill.date)}</span>
                <span>{money(bill)}</span>
                <span>{BILL[bill.status] || bill.status}</span>
                {bill.receipt && <a href={bill.receipt} target="_blank" rel="noopener noreferrer">Receipt</a>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SmallWindow>
  );
}

ManagePlan.propTypes = { plan: PropTypes.object.isRequired, onClose: PropTypes.func.isRequired };

export default ManagePlan;
