import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import axios from '../../Api/apiClient';
import { API_URL } from '../../Api/config';
import { longDate } from '../../utils/planText';

// The plan of one candidate or employer. The admin can give a month, or end one.
function UserPlan({ type, id }) {
  const url = `${API_URL}/dashboard/user-plans/${type}/${id}/`;
  const [data, setData] = useState(null);
  const [choice, setChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let shown = true;
    axios.get(url)
      .then((response) => { if (shown) setData(response.data); })
      .catch(() => { if (shown) setError('Could not load the plan. Please reload the page.'); });
    return () => { shown = false; };
  }, [url]);

  const plan = data?.current;
  const chosen = data?.choices.find((item) => String(item.id) === choice) || data?.choices[0];

  const send = async (action) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'question',
      title: action === 'give' ? `Give ${chosen.name} for 30 days?` : `End the ${plan.plan} plan now?`,
      text: action === 'give'
        ? 'No payment is taken. The plan ends by itself after 30 days.'
        : `${plan.given ? '' : 'The user paid for this plan, and no money is sent back. '}The user loses it today.`,
      showCancelButton: true,
      confirmButtonText: action === 'give' ? 'Give plan' : 'End plan',
    });
    if (!isConfirmed) return;
    setBusy(true);
    setError('');
    try {
      const response = await axios.post(url, { action, plan_id: chosen?.id });
      setData(response.data);
    } catch (reason) {
      setError(reason.response?.data?.error || 'This did not work. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const stateText = () => {
    if (!plan) return 'No plan yet.';
    const source = plan.given ? 'given by an admin' : 'paid';
    if (plan.given === null) return `${plan.plan} has ended${plan.ends ? ` on ${longDate(plan.ends)}` : ''}.`;
    if (plan.on_hold) return `${plan.plan} (${source}), on hold after a refund or a dispute.`;
    if (!plan.running) return `${plan.plan} (${source}) has ended${plan.ends ? ` on ${longDate(plan.ends)}` : ''}.`;
    return `${plan.plan} (${source}), ${plan.renews ? 'renews' : 'ends'} on ${longDate(plan.ends)}.`;
  };

  return (
    <div className="card user-plan">
      <h3 className="section-title">Subscription</h3>
      {error && <p className="error-message" role="alert">{error}</p>}
      {!data && !error && <p className="section-content">Loading...</p>}
      {data && <p className="section-content">{stateText()}</p>}
      {plan?.running && plan.type === 'employer' && <p className="section-content">Jobs used: {plan.jobs_used} of {plan.job_limit}</p>}
      {data && !plan?.running && !plan?.on_hold && (
        <div className="user-plan__give">
          {data.choices.length > 1 && (
            <select aria-label="Plan" value={choice || data.choices[0].id} onChange={(event) => setChoice(event.target.value)}>
              {data.choices.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          )}
          {data.choices.length
            ? <button type="button" className="btn btn-success" onClick={() => send('give')} disabled={busy}>Give {chosen.name} for 30 days</button>
            : <p className="section-content">Create a plan under Subscription Plans first.</p>}
        </div>
      )}
      {plan?.running && (plan.given || plan.type === 'employer') && (
        <button type="button" className="btn btn-danger" onClick={() => send('end')} disabled={busy}>End plan now</button>
      )}
      {plan?.running && !plan.given && plan.type === 'candidate' && (
        <p className="wn-muted">Paid. It ends by itself. To end it now, refund the payment in Stripe.</p>
      )}
    </div>
  );
}

UserPlan.propTypes = {
  type: PropTypes.oneOf(['candidate', 'employer']).isRequired,
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default UserPlan;
