import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { BriefcaseBusiness, CalendarDays, CalendarPlus, Check, Crown, Layers, RefreshCwOff, Rocket, ShieldCheck, Sprout } from 'lucide-react';
import { API_URL } from '../../Api/config';
import axios from '../../Api/apiClient';
import { jobsText, rupees, UNLIMITED_JOBS } from '../../utils/planText';
import useBackFromPayment from '../../utils/useBackFromPayment';
import Loading from '../Common/Loading';
import PaymentBox from '../Common/PaymentBox';
import { PlanHero, PlanPromises } from '../Common/PlanExtras';

const PAYMENT_URL = `${API_URL}/api/payment/subscription`;
const DAY = 24 * 60 * 60 * 1000;
const ICONS = { basic: Sprout, standard: Rocket, premium: Crown };
const PROMISES = [
  [ShieldCheck, 'Secure payment', 'You pay on Stripe. We never see your card number.'],
  [RefreshCwOff, 'No automatic renewal', 'You pay once and renew only when you want to.'],
  [CalendarPlus, 'Keep what is left', 'Days and jobs you have left are added to your next plan.'],
];

const dateText = (value) =>
  value ? new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';

// Asks our server, which asks Stripe. A payment can need a few seconds to be confirmed.
const confirmPayment = async (sessionId) => {
  for (let tries = 0; ; tries++) {
    const { data } = await axios.post(`${PAYMENT_URL}/verify/`, { session_id: sessionId });
    if (data.paid || tries === 4) return data;
    await new Promise((resolve) => { setTimeout(resolve, 3000); });
  }
};

const SubscriptionPlans = () => {
  const [params, setParams] = useSearchParams();
  const [sessionId] = useState(params.get('session_id'));
  const [cancelled] = useState(params.get('payment') === 'cancelled');
  const [plans, setPlans] = useState(null);
  const [usage, setUsage] = useState(null);
  const [error, setError] = useState('');
  const [payingPlan, setPayingPlan] = useState(null);
  const [payment, setPayment] = useState(null); // open in the box
  useBackFromPayment(() => setPayingPlan(null));

  const loadUsage = useCallback(async () => {
    const { data } = await axios.get(`${API_URL}/api/empjob/job-usage/`);
    setUsage(data);
  }, []);

  useEffect(() => {
    axios.get(`${PAYMENT_URL}/plans/`)
      .then(({ data }) => setPlans(data))
      .catch(() => { setPlans([]); setError('Failed to load subscription plans. Please reload the page.'); });
    loadUsage().catch(() => setError('Failed to load your subscription. Please reload the page.'));

    if (sessionId || cancelled) setParams({}, { replace: true });
    if (sessionId) {
      confirmPayment(sessionId)
        .then((data) => {
          if (data.paid) loadUsage().catch(() => {});
          return Swal.fire(data.paid
            ? { icon: 'success', title: 'Payment successful', text: `Your ${data.plan} plan is active until ${dateText(data.end_date)}.` }
            : { icon: 'info', title: 'Payment not confirmed yet', text: 'Your plan starts as soon as Stripe confirms the payment. Please do not pay again.' });
        })
        .catch((requestError) => Swal.fire({
          icon: 'warning',
          title: 'Payment not confirmed yet',
          text: requestError.response?.data?.message || 'Reload this page in a minute; please do not pay again.',
        }));
      return;
    }

    // Finishes a payment whose confirmation got lost, for example when the browser was closed.
    axios.post(`${PAYMENT_URL}/recover/`)
      .then(({ data }) => {
        if (!data.recovered) return;
        loadUsage();
        Swal.fire({ icon: 'success', title: 'Payment received', text: 'Your earlier payment was confirmed and your plan is active.' });
      })
      .catch(() => {}); // tried again on the next visit
    // Only once, when the page opens.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const active = Boolean(usage?.has_active_subscription);
  const isCurrent = (plan) => active && usage.subscription_plan_id === plan.id;
  const planName = active ? usage.subscription_plan : usage?.renewal_subscription_plan;
  const daysLeft = active ? (new Date(usage.subscription_end_date) - Date.now()) / DAY : 0;
  const planToRenew = plans?.find((plan) => plan.name.toLowerCase() === planName);
  const mostJobs = plans?.length > 1 ? Math.max(...plans.map((plan) => plan.job_limit)) : null;
  const noJobsLeft = active && usage.remaining_jobs === 0;

  const confirmed = async (plan) => {
    if (!active) return true;
    const losesUnlimited = usage.job_limit === UNLIMITED_JOBS && plan.job_limit !== UNLIMITED_JOBS;
    const { isConfirmed } = await Swal.fire({
      icon: 'question',
      title: isCurrent(plan) ? `Renew ${plan.name}?` : `Change to ${plan.name}?`,
      text: losesUnlimited
        ? `The new plan starts today. Your remaining days are added to it, but it only includes ${jobsText(plan.job_limit)}.`
        : 'The new period starts today. The days and jobs you have left are added to it.',
      showCancelButton: true,
      confirmButtonText: `Continue, ${rupees(plan.price)}`,
    });
    return isConfirmed;
  };

  const buy = async (plan) => {
    if (payingPlan || !(await confirmed(plan))) return;
    setPayingPlan(plan.id);
    setError('');
    try {
      const { data } = await axios.post(`${PAYMENT_URL}/create/`, { plan_id: plan.id });
      if (data.url) window.location.assign(data.url);
      else setPayment(data);
    } catch (requestError) {
      setPayingPlan(null);
      Swal.fire({ icon: 'error', title: 'Payment not started', text: requestError.response?.data?.message || 'Please try again.' });
    }
  };

  const buttonText = (plan) => {
    if (payingPlan === plan.id) return 'Opening payment...';
    if (isCurrent(plan)) return 'Renew Plan';
    return active ? 'Change to this plan' : 'Subscribe Now';
  };

  return (
    <div className="subscription-wrapper">
      {payment && <PaymentBox payment={payment} onClose={() => { setPayment(null); setPayingPlan(null); }} />}
      <div className="subscription-container">
        <PlanHero label="Plans for employers" title="Find the right people sooner">
          Choose how many jobs you want to post. Your plan starts as soon as the payment is confirmed.
        </PlanHero>

        {usage && (
          <div className="job-usage-dashboard">
            <div className="usage-header">
              <h3>Your Subscription Status</h3>
              {active && <div className="subscription-badge"><span>{usage.subscription_plan}</span></div>}
            </div>
            <div className="usage-stats-container">
              <div className="usage-stat-card">
                <div className="stat-icon jobs-icon"><BriefcaseBusiness /></div>
                <div className="stat-content">
                  <h4>Active Jobs</h4>
                  <p className="stat-value">{usage.job_count}</p>
                </div>
              </div>
              <div className="usage-stat-card">
                <div className="stat-icon remaining-icon"><Layers /></div>
                <div className="stat-content">
                  <h4>Remaining Jobs</h4>
                  <p className="stat-value">{usage.remaining_jobs}</p>
                </div>
              </div>
              <div className="usage-stat-card">
                <div className="stat-icon expiry-icon"><CalendarDays /></div>
                <div className="stat-content">
                  <h4>{active ? 'Expires On' : 'Subscription'}</h4>
                  <p className="stat-value">{active ? dateText(usage.subscription_end_date) : 'Inactive'}</p>
                </div>
              </div>
            </div>
            {planToRenew && (!active || daysLeft <= 7 || noJobsLeft) && (
              <div className="renewal-notice">
                <p>
                  {!active && `Your ${planToRenew.name} plan ended on ${dateText(usage.renewal_subscription_end_date)}.`}
                  {active && noJobsLeft && 'You have used all the jobs in your plan. Renew it or choose a bigger one.'}
                  {active && !noJobsLeft && `Your ${planToRenew.name} plan ends on ${dateText(usage.subscription_end_date)}.`}
                </p>
                <button type="button" className="renew-button" onClick={() => buy(planToRenew)} disabled={Boolean(payingPlan)}>
                  {`Renew ${planToRenew.name}`}
                </button>
              </div>
            )}
          </div>
        )}

        {cancelled && <p className="rc-note" role="status">You left the payment page. Nothing was charged.</p>}
        {error && <div className="error-message" role="alert">{error}</div>}
        {!plans && <Loading />}
        {plans?.length === 0 && !error && <div className="no-plans-message"><p>No subscription plans available.</p></div>}

        <div className="plans-grid">
          {plans?.map((plan) => {
            const Icon = ICONS[plan.name.toLowerCase()] || Layers;
            const featured = plan.job_limit === mostJobs;
            return (
            <div key={plan.id} className={`plan-card ${isCurrent(plan) ? 'plan-active' : ''} ${featured ? 'plan-featured' : ''}`}>
              {isCurrent(plan) && <div className="current-plan-badge">CURRENT PLAN</div>}
              {!isCurrent(plan) && featured && <div className="popular-badge">MOST JOBS</div>}
              <span className="stat-icon plan-icon"><Icon aria-hidden="true" /></span>
              <h3>{plan.name}</h3>
              <p className="plan-description">{plan.description}</p>
              <div className="plan-pricing">
                <p className="plan-price">{rupees(plan.price)}<span> / {plan.duration} days</span></p>
                <p className="plan-feature"><Check size={17} className="feature-check" /> {jobsText(plan.job_limit)} to post</p>
                <p className="plan-feature"><Check size={17} className="feature-check" /> Active for {plan.duration} days</p>
                <p className="plan-feature"><Check size={17} className="feature-check" /> Premium Support</p>
              </div>
              <button
                type="button"
                className="subscribe-button"
                onClick={() => buy(plan)}
                disabled={Boolean(payingPlan) || !usage}
              >
                {buttonText(plan)}
              </button>
            </div>
            );
          })}
        </div>
        {plans?.length > 0 && <PlanPromises items={PROMISES} />}
      </div>
    </div>
  );
};

export default SubscriptionPlans;
