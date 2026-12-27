import React from 'react';
import PropTypes from 'prop-types';

// How much of a profile is filled in, and what is still missing.
function ProfileStrength({ items, onEdit }) {
  const missing = items.filter(([, value]) => !value).map(([label]) => label);
  const percent = Math.round(((items.length - missing.length) / items.length) * 100);

  return (
    <section className="wn-card pf-card">
      <div className="pf-strength__top">
        <h2>Profile complete</h2>
        <strong>{percent}%</strong>
      </div>
      <div className="pf-strength__bar" role="progressbar" aria-label="Profile complete" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${percent}%` }} />
      </div>
      {missing.length > 0 ? (
        <>
          <p className="wn-muted">Still missing: {missing.join(', ')}.</p>
          <button type="button" className="pf-link-btn" onClick={onEdit}>Complete your profile</button>
        </>
      ) : (
        <p className="wn-muted">Everything is filled in.</p>
      )}
    </section>
  );
}

ProfileStrength.propTypes = {
  items: PropTypes.arrayOf(PropTypes.array).isRequired,
  onEdit: PropTypes.func.isRequired,
};

export default ProfileStrength;
