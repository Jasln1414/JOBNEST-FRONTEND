import React from 'react';
import PropTypes from 'prop-types';

// The top of a page with plans
export const PlanHero = ({ label, title, children }) => (
  <header className="plan-hero">
    <p className="plan-hero__label">{label}</p>
    <h1>{title}</h1>
    <p className="plan-hero__text">{children}</p>
  </header>
);

PlanHero.propTypes = { label: PropTypes.string.isRequired, title: PropTypes.string.isRequired, children: PropTypes.node.isRequired };

// What to know before paying: [Icon, title, text]
export const PlanPromises = ({ items }) => (
  <ul className="plan-promises">
    {items.map(([Icon, title, text]) => (
      <li key={title}>
        <span className="stat-icon"><Icon aria-hidden="true" /></span>
        <div><strong>{title}</strong><p>{text}</p></div>
      </li>
    ))}
  </ul>
);

PlanPromises.propTypes = { items: PropTypes.arrayOf(PropTypes.array).isRequired };
