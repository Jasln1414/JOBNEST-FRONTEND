import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarX2, Check, Crown, FileSearch, ShieldCheck, Sprout } from 'lucide-react';
import { API_URL } from '../../Api/config';
import axios from '../../Api/apiClient';
import useBackFromPayment from '../../utils/useBackFromPayment';
import Loading from '../../Components/Common/Loading';
import CurrencySwitch, { useCurrency } from '../../Components/Common/CurrencySwitch';
import ManagePlan from '../../Components/Common/ManagePlan';
import PaymentBox from '../../Components/Common/PaymentBox';
import { checksText, longDate, money } from '../../utils/planText';
import { PlanHero, PlanPromises } from '../../Components/Common/PlanExtras';

const URL = `${API_URL}/api/careers/plan/`;
const PROMISES = [
  [ShieldCheck, 'Secure payment', 'You pay on Stripe. We never see your card number.'],
  [CalendarX2, 'No automatic payment', 'You pay once. Your plan ends by itself after 30 days.'],
  [FileSearch, 'Applying stays free', 'You only pay for more resume checks.'],
];

const Feature = ({ children }) => <p className="plan-feature"><Check size={17} className="feature-check" aria-hidden="true" /> {children}</p>;

function CandidatePlans() {
  const [params, setParams] = useSearchParams();
  const [payment] = useState(params.get('payment'));
  const [managing, setManaging] = useState(false);
  const [currency, setCurrency] = useCurrency();
  const [plan, setPlan] = useState(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(null); // the payment in the box
  useBackFromPayment(() => setBusy(false));
  const [error, setError] = useState('');

  const load = useCallback(async (refresh) => {
    const { data } = await axios.get(URL, { params: refresh ? { refresh: 1 } : {} });
    setPlan(data);
    return data;
  }, []);

  useEffect(() => {
    let stopped = false;
    let timer;
    const start = async (triesLeft) => {
      try {
        const data = await load(payment === 'done');
        // Stripe can need a few seconds to confirm a payment.
        if (payment === 'done' && !data.is_pro && triesLeft > 0 && !stopped) timer = setTimeout(() => start(triesLeft - 1), 3000);
      } catch {
        if (!stopped) setError('Could not load your plan. Please reload the page.');
      }
    };
    start(5);
    if (payment) setParams({}, { replace: true });
    return () => { stopped = true; clearTimeout(timer); };
    // Only once, when the page opens.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const buy = async (chosen) => {
    setBusy(chosen.id);
    setError('');
    try {
      const { data } = await axios.post(`${URL}checkout/`, { plan_id: chosen.id, currency });
      if (data.url) window.location.assign(data.url);
      else setOpen(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'This did not work. Please try again.');
      setBusy(false);
    }
  };

  if (!plan) return error ? <div className="error-container" role="alert">{error}</div> : <Loading />;
  const isPro = plan.is_pro;
  const priceOf = (item) => ({ amount: currency === 'USD' ? item.price_usd : item.price, currency });

  return (
    <>
      {open && <PaymentBox payment={open} onClose={() => { setOpen(null); setBusy(false); }} />}
      {managing && (
        <ManagePlan
          plan={plan}
          onClose={() => setManaging(false)}
        />
      )}
      <PlanHero label="My Plan" title="Get your resume ready for the job you want">
        {checksText(plan.limit) === 'Unlimited' ? 'Unlimited resume checks.' : `${plan.left} of ${plan.limit} resume checks left this month.`}
      </PlanHero>
      {payment === 'done' && (
        <p className="status-message" role="status">{isPro ? `Payment received. ${plan.plan} is active.` : 'Waiting for Stripe to confirm your payment...'}</p>
      )}
      {payment === 'cancelled' && !isPro && <p className="rc-note" role="status">You left the payment page. Nothing was charged.</p>}
      {plan.on_hold && <p className="status-message status-error" role="alert">Your plan is on hold. Please contact support.</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!isPro && plan.can_pay && plan.plans.length > 0 && <CurrencySwitch value={currency} onChange={setCurrency} disabled={Boolean(busy)} />}
      {!isPro && !plan.on_hold && plan.plan && <p className="rc-note" role="status">Your {plan.plan} plan has ended. Choose your next plan below.</p>}
      <div className="plans-grid rc-plans">
        <div className={`plan-card ${isPro ? '' : 'plan-active'}`}>
          {!isPro && <div className="current-plan-badge">CURRENT PLAN</div>}
          <span className="stat-icon plan-icon"><Sprout aria-hidden="true" /></span>
          <h3>Free</h3>
          <p className="plan-description">Everything you need to find a job</p>
          <p className="plan-price">Free</p>
          <div className="plan-pricing">
            <Feature>Search, save and apply without limits</Feature>
            <Feature>Chat and video interviews</Feature>
            <Feature>{plan.free_checks} resume checks a month</Feature>
          </div>
        </div>
        {plan.plans.map((item) => {
          const mine = isPro && item.id === plan.plan_id;
          const price = priceOf(item);
          return (
            <div key={item.id} className={`plan-card plan-featured ${mine ? 'plan-active' : ''}`}>
              {mine && <div className="current-plan-badge">CURRENT PLAN</div>}
              <span className="stat-icon plan-icon"><Crown aria-hidden="true" /></span>
              <h3>{item.name}</h3>
              <p className="plan-description">{item.description}</p>
              <p className="plan-price">{price.amount ? <>{money(price)}<span> / 30 days</span></> : <span>Only sold in rupees</span>}</p>
              <div className="plan-pricing">
                <Feature>Everything in Free</Feature>
                <Feature>{checksText(item.checks)} resume checks a month</Feature>
                <Feature>One payment, no renewal</Feature>
              </div>
              {mine && plan.ends && <p className="wn-muted rc-left">{plan.renews ? 'Renews' : 'Ends'} on {longDate(plan.ends)}</p>}
              {mine && plan.given && <p className="rc-note">WorkNest gave you this plan. You can choose the next one when it has ended.</p>}
              {mine && plan.can_manage && (
                <button type="button" className="subscribe-button" onClick={() => setManaging(true)}>Manage plan</button>
              )}
              {!isPro && (
                <button type="button" className="subscribe-button" onClick={() => buy(item)} disabled={Boolean(busy) || !plan.can_pay || !price.amount}>
                  {busy === item.id ? 'Opening payment...' : `Get ${item.name}`}
                </button>
              )}
              {isPro && !mine && <p className="wn-muted rc-left">You can choose this when your {plan.plan} plan has ended.</p>}
              {!isPro && <p className="wn-muted rc-left">{plan.can_pay ? 'Secure payment by Stripe.' : 'Card payments are not set up on this site yet.'}</p>}
            </div>
          );
        })}
      </div>
      <PlanPromises items={PROMISES} />
    </>
  );
}

export default CandidatePlans;
