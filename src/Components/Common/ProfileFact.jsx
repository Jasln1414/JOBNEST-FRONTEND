import React from 'react';
import PropTypes from 'prop-types';

// One labelled line of a profile, with a link when href is given.
function ProfileFact({ icon: Icon, label, value, href, empty = 'Not added yet' }) {
  let content = value || <span className="wn-muted">{empty}</span>;
  if (value && href) {
    const external = /^https?:/i.test(href);
    content = <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{value}</a>;
  }
  return (
    <li className="pf-fact">
      <Icon aria-hidden="true" />
      <div>
        <span>{label}</span>
        <p>{content}</p>
      </div>
    </li>
  );
}

ProfileFact.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  href: PropTypes.string,
  empty: PropTypes.string,
};

export default ProfileFact;
