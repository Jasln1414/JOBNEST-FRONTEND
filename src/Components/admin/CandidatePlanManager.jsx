import React, { useCallback, useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import axios from '../../Api/apiClient';
import { API_URL } from '../../Api/config';
import { checksText, money, rupees, UNLIMITED_JOBS } from '../../utils/planText';

const URL = `${API_URL}/dashboard/candidate-plans/`;
const EMPTY = { name: '', description: '', price: '', price_usd: '', checks: '', on_sale: true };

const problemOf = (reason) => {
  const found = Object.values(reason.response?.data || {}).flat()[0];
  return typeof found === 'string' && found.length < 300 ? found : 'This did not work. Please try again.';
};

// The admin adds, changes and removes the plans that candidates can buy.
function CandidatePlanManager() {
  const [plans, setPlans] = useState(null);
  const [form, setForm] = useState(null); // the plan in the window
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const load = useCallback(() => axios.get(URL)
    .then(({ data }) => { setPlans(data); setError(''); })
    .catch(() => setError('Could not load the candidate plans. Please reload the page.')), []);
  useEffect(() => { load(); }, [load]);

  const open = (plan) => {
    setFormError('');
    setForm(plan ? { ...plan, price_usd: plan.price_usd ?? '' } : EMPTY);
  };
  const change = ({ target }) => setForm((old) => ({ ...old, [target.name]: target.type === 'checkbox' ? target.checked : target.value }));

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    const plan = { ...form, price_usd: form.price_usd === '' ? null : form.price_usd };
    try {
      await (form.id ? axios.put(`${URL}${form.id}/`, plan) : axios.post(URL, plan));
      setForm(null);
      await load();
    } catch (reason) {
      setFormError(problemOf(reason));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (plan) => {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning', title: `Delete ${plan.name}?`, text: 'This cannot be undone.',
      showCancelButton: true, confirmButtonText: 'Delete plan',
    });
    if (!isConfirmed) return;
    setBusy(true);
    try {
      await axios.delete(`${URL}${plan.id}/`);
      await load();
    } catch (reason) {
      Swal.fire({ icon: 'info', title: 'Not deleted', text: problemOf(reason) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="candidate-plans">
      <h2>Candidate plans</h2>
      {error && <p className="error-message" role="alert">{error}</p>}
      <div className="table-responsive">
        <div className="button-container">
          <button type="button" className="add-plan-button" onClick={() => open(null)} disabled={busy}>Add Candidate Plan</button>
        </div>
        <table className="plans-table">
          <thead>
            <tr><th>Name</th><th>Description</th><th>Price (₹)</th><th>Price ($)</th><th>Days</th><th>Checks</th><th>On sale</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {!plans?.length && <tr><td colSpan="8" className="no-data">{plans ? 'No candidate plans yet.' : 'Loading plans...'}</td></tr>}
            {plans?.map((plan) => (
              <tr key={plan.id}>
                <td data-label="Name">{plan.name}</td>
                <td data-label="Description" className="description-cell">{plan.description}</td>
                <td data-label="Price (₹)">{rupees(plan.price)}</td>
                <td data-label="Price ($)">{plan.price_usd ? money({ amount: plan.price_usd, currency: 'USD' }) : 'Not set'}</td>
                <td data-label="Days">30</td>
                <td data-label="Checks">{checksText(plan.checks)}</td>
                <td data-label="On sale">{plan.on_sale ? 'Yes' : 'No'}</td>
                <td data-label="Actions" className="actions-cell">
                  <button type="button" className="edit-button" onClick={() => open(plan)} disabled={busy} aria-label={`Edit ${plan.name} candidate plan`}>Edit</button>
                  <button type="button" className="delete-button" onClick={() => remove(plan)} disabled={busy} aria-label={`Delete ${plan.name} candidate plan`}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="modal-overlay" onClick={() => setForm(null)} role="dialog" aria-modal="true" aria-label="Candidate plan">
          <div className="modal-content" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h2>{form.id ? 'Edit Candidate Plan' : 'Add Candidate Plan'}</h2>
              <button type="button" className="close-modal" onClick={() => setForm(null)} aria-label="Close">×</button>
            </div>
            <form onSubmit={save} className="modal-form">
              {formError && <p className="error-message" role="alert">{formError}</p>}
              <div className="form-group">
                <label htmlFor="cp-name">Plan Name *</label>
                <input id="cp-name" name="name" type="text" maxLength="40" value={form.name} onChange={change} placeholder="For example: Pro Plus" required />
              </div>
              <div className="form-group">
                <label htmlFor="cp-description">Description *</label>
                <textarea id="cp-description" name="description" rows="3" maxLength="200" value={form.description} onChange={change} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="cp-price">Price (₹) *</label>
                  <input id="cp-price" name="price" type="number" min="50" step="0.01" value={form.price} onChange={change} required />
                </div>
                <div className="form-group">
                  <label htmlFor="cp-usd">Price ($)</label>
                  <input id="cp-usd" name="price_usd" type="number" min="0.5" step="0.01" value={form.price_usd} onChange={change} placeholder="Empty: only rupees" />
                </div>
                <div className="form-group">
                  <label htmlFor="cp-checks">Resume checks a month *</label>
                  <input id="cp-checks" name="checks" type="number" min="1" step="1" value={form.checks} onChange={change} required />
                </div>
              </div>
              <label className="on-sale"><input name="on_sale" type="checkbox" checked={form.on_sale} onChange={change} /> On sale (candidates can choose it)</label>
              <div className="form-note">
                <p><strong>Note:</strong> Every plan ends by itself after 30 days. Enter {UNLIMITED_JOBS} for unlimited checks. A new price is for new payments. A new number of checks also counts for candidates who have the plan now.</p>
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-button" disabled={busy}>{busy ? 'Saving...' : 'Save Plan'}</button>
                <button type="button" className="cancel-button" onClick={() => setForm(null)} disabled={busy}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default CandidatePlanManager;
