import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { CreditCard } from 'lucide-react';
import axios from '../../Api/apiClient';
import { API_URL } from '../../Api/config';
import { longDate, money } from '../../utils/planText';
import SmallWindow from './SmallWindow';

const URL = `${API_URL}/api/careers/plan/manage/`;
const BILL = { paid: 'Paid', open: 'Not paid', void: 'Cancelled', uncollectible: 'Not paid' };
const METHOD = { link: 'Your card saved with Link, by Stripe' };
const problem = (error) => error.response?.data?.message || 'This did not work. Please try again.';

// The candidate's plan: when it renews, the card, stopping it and the earlier payments
function ManagePlan({ plan, onClose, onChange, onChangeCard }) {
  const [found, setFound] = useState(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let shown = true;
    axios.get(URL).then(({ data }) => shown && setFound(data)).catch((reason) => shown && setError(problem(reason)));
    return () => { shown = false; };
  }, []);

  const send = async (action) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await axios.post(URL, { action });
      onChange(data);
      setAsking(false);
    } catch (reason) {
      setError(problem(reason));
    } finally {
      setBusy(false);
    }
  };

  const card = found?.card;

  return (
    <SmallWindow label="Your plan" onClose={onClose}>
      <div className="manage-plan">
        <section className="manage-plan__top">
          <p>WorkNest Pro</p>
          {plan.price && <strong>{money(plan.price)}<span> / {plan.price.interval}</span></strong>}
          {plan.ends && <p>{plan.cancelled ? 'Stops' : 'Renews'} on {longDate(plan.ends)}</p>}
        </section>
        {error && <p className="manage-plan__error" role="alert">{error}</p>}

        <section className="manage-plan__card">
          <CreditCard size={22} aria-hidden="true" />
          <div>
            <h3>Card</h3>
            {!found && !error && <p>Loading...</p>}
            {found && !card && <p>{found.method ? METHOD[found.method] || 'Saved at Stripe' : 'No card saved'}</p>}
            {card && <p><span className="manage-plan__brand">{card.brand}</span> ending in {card.last4}, valid until {card.exp_month}/{card.exp_year}</p>}
          </div>
          <button type="button" onClick={onChangeCard} disabled={busy}>Change</button>
        </section>

        {found?.bills.length > 0 && (
          <section>
            <h3>Payments</h3>
            <ul className="manage-plan__bills">
              {found.bills.map((bill) => (
                <li key={bill.id}>
                  <span>{longDate(bill.date)}</span>
                  <span>{money(bill)}</span>
                  <span>{BILL[bill.status] || bill.status}</span>
                  {bill.receipt && <a href={bill.receipt} target="_blank" rel="noopener noreferrer">Receipt</a>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {plan.cancelled && (
          <button type="button" className="subscribe-button" onClick={() => send('keep')} disabled={busy}>Keep Pro</button>
        )}
        {!plan.cancelled && !asking && (
          <button type="button" className="manage-plan__stop" onClick={() => setAsking(true)}>Cancel plan</button>
        )}
        {!plan.cancelled && asking && (
          <section className="manage-plan__ask">
            <p>Cancel Pro? {plan.is_pro && plan.ends && `You can use it until ${longDate(plan.ends)}. `}You will not be charged again.</p>
            <div>
              <button type="button" onClick={() => setAsking(false)} disabled={busy}>No, keep it</button>
              <button type="button" className="is-stop" onClick={() => send('cancel')} disabled={busy}>Yes, cancel</button>
            </div>
          </section>
        )}
      </div>
    </SmallWindow>
  );
}

ManagePlan.propTypes = {
  plan: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  onChangeCard: PropTypes.func.isRequired,
};

export default ManagePlan;
