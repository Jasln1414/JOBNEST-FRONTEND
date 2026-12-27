import React from 'react';
import { Link } from 'react-router-dom';
import './NotFound.css';

function NotFound({ home = '/', homeLabel = 'Go to the home page' }) {
  return (
    <main className="wn-not-found">
      <p className="wn-not-found__code">404</p>
      <h1>Page not found</h1>
      <p>This page does not exist or has been moved.</p>
      <Link to={home} className="wn-not-found__link">{homeLabel}</Link>
    </main>
  );
}

export default NotFound;
