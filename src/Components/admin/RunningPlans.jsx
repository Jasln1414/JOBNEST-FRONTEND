import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../../Api/apiClient';
import { API_URL } from '../../Api/config';
import { longDate } from '../../utils/planText';

// Everyone who has a plan now, the first to end on top
function RunningPlans() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let shown = true;
    axios.get(`${API_URL}/dashboard/user-plans/`)
      .then(({ data }) => { if (shown) setRows(data); })
      .catch(() => { if (shown) setError('Could not load the users with a plan. Please reload the page.'); });
    return () => { shown = false; };
  }, []);

  return (
    <section className="running-plans">
      <h2>Users with a plan</h2>
      <p className="wn-muted">To give a plan, open a user under Candidates or Employers.</p>
      {error && <p className="error-message" role="alert">{error}</p>}
      {rows?.length === 0 && <p className="wn-muted">Nobody has a plan now.</p>}
      {rows?.length > 0 && (
        <div className="table-responsive">
          <table className="plans-table">
            <thead><tr><th>Name</th><th>User</th><th>Plan</th><th>How</th><th>Until</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.type}-${row.id}`}>
                  <td data-label="Name"><Link className="link" to={`/admin/${row.type === 'candidate' ? 'cdetails' : 'edetails'}/${row.id}`}>{row.name}</Link></td>
                  <td data-label="User">{row.type === 'candidate' ? 'Candidate' : 'Employer'}</td>
                  <td data-label="Plan">{row.plan}</td>
                  <td data-label="How">{row.given ? 'Given' : 'Paid'}</td>
                  <td data-label="Until">{row.on_hold ? 'On hold' : row.ends && `${longDate(row.ends)}${row.renews ? ', then renews' : ''}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default RunningPlans;
