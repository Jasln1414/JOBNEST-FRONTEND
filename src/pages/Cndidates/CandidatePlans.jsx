import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarX2, Check, Crown, FileSearch, ShieldCheck, Sprout } from 'lucide-react';
import { API_URL } from '../../Api/config';
import axios from '../../Api/apiClient';
import useBackFromPayment from '../../utils/useBackFromPayment';
import Loading from '../../Components/Common/Loading';
import ManagePlan from '../../Components/Common/ManagePlan';
import PaymentBox from '../../Components/Common/PaymentBox';
import { longDate, money } from '../../utils/planText';
import { PlanHero, PlanPromises } from '../../Components/Common/PlanExtras';

const URL = `${API_URL}/api/careers/plan/`;
const PROMISES = [
  [ShieldCheck, 'Secure payment', 'You pay on Stripe. We never see your card number.'],
  [CalendarX2, 'Cancel at any time', 'Pro stays active until the end of the time you paid for.'],
  [FileSearch, 'Applying stays free', 'You only pay for more resume checks.'],
];

const Feature = ({ children }) => <p className="plan-feature"><Check size={17} className="feature-check" aria-hidden="true" /> {children}</p>;

function CandidatePlans() {
  const [params, setParams] = useSearchParams();
  const [payment] = useState(params.get('payment'));
  const [newCard] = useState(params.get('card'));
  const [managing, setManaging] = useState(false);
  const [message, setMessage] = useState('');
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
    if (newCard) {
      axios.post(`${URL}card/`, { session_id: newCard })
        .then(() => setMessage('Your new card is saved.'))
        .catch((reason) => setError(reason.response?.data?.message || 'We could not check your new card. Please reload the page.'))
        .finally(() => start(0));
    } else {
      start(5);
    }
    if (payment || newCard) setParams({}, { replace: true });
    return () => { stopped = true; clearTimeout(timer); };
    // Only once, when the page opens.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = async (path) => {
    setBusy(true);
    setError('');
    setManaging(false);
    try {
      const { data } = await axios.post(`${URL}${path}/`);
      if (data.url) window.location.assign(data.url);
      else setOpen(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'This did not work. Please try again.');
      setBusy(false);
    }
  };

  if (!plan) return error ? <div className="error-container" role="alert">{error}</div> : <Loading />;
  const { is_pro: isPro, price } = plan;

  return (
    <>
      {open && <PaymentBox payment={open} onClose={() => { setOpen(null); setBusy(false); }} />}
      {managing && (
        <ManagePlan
          plan={plan}
          onClose={() => setManaging(false)}
          onChange={(change) => setPlan((before) => ({ ...before, ...change }))}
          onChangeCard={() => goTo('card')}
        />
      )}
      <PlanHero label="My Plan" title="Get your resume ready for the job you want">
        {plan.left} of {plan.limit} resume checks left this month.
      </PlanHero>
      {payment === 'done' && (
        <p className="status-message" role="status">{isPro ? 'Payment received. Pro is active.' : 'Waiting for Stripe to confirm your payment...'}</p>
      )}
      {payment === 'cancelled' && !isPro && <p className="rc-note" role="status">You left the payment page. Nothing was charged.</p>}
      {plan.on_hold && <p className="status-message status-error" role="alert">Your plan is on hold. Please contact support.</p>}
      {['past_due', 'unpaid'].includes(plan.status) && (
        <p className="status-message status-error" role="alert">Your last payment failed. Open &quot;Manage plan&quot; to update your card.</p>
      )}
      {message && <p className="status-message" role="status">{message}</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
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
        <div className={`plan-card plan-featured ${isPro ? 'plan-active' : ''}`}>
          <div className={isPro ? 'current-plan-badge' : 'popular-badge'}>{isPro ? 'CURRENT PLAN' : 'MORE CHECKS'}</div>
          <span className="stat-icon plan-icon"><Crown aria-hidden="true" /></span>
          <h3>Pro</h3>
          <p className="plan-description">For an active job search</p>
          {price && <p className="plan-price">{money(price)}<span> / {price.interval}</span></p>}
          <div className="plan-pricing">
            <Feature>Everything in Free</Feature>
            <Feature>{plan.pro_checks} resume checks a month</Feature>
            <Feature>Cancel at any time</Feature>
          </div>
          {isPro && plan.ends && <p className="wn-muted rc-left">{plan.cancelled || plan.given ? 'Ends' : 'Renews'} on {longDate(plan.ends)}</p>}
          {plan.given && isPro && <p className="rc-note">WorkNest gave you this plan. You can buy the next one when it has ended.</p>}
          {plan.given && isPro ? null : plan.can_manage && plan.status !== 'canceled' ? (
            <button type="button" className="subscribe-button" onClick={() => setManaging(true)} disabled={busy}>Manage plan</button>
          ) : (
            <button type="button" className="subscribe-button" onClick={() => goTo('checkout')} disabled={busy || !price}>
              {busy ? 'Opening payment...' : 'Get Pro'}
            </button>
          )}
          <p className="wn-muted rc-left">{price ? 'Secure payment by Stripe.' : 'Card payments are not set up on this site yet.'}</p>
        </div>
      </div>
      <PlanPromises items={PROMISES} />
    </>
  );
}

export default CandidatePlans;
