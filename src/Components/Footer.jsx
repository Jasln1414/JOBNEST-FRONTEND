import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import useHasRole from '../utils/useHasRole';
import Brand from './Common/Brand';

function Footer() {
  const { pathname } = useLocation();
  const candidate = useHasRole('candidate');
  const employer = useHasRole('employer');
  // Signed-out visitors go to the login first.
  const forCandidate = (page) => (candidate ? `/candidate/${page}` : '/candidate/login');
  const forEmployer = (page) => (employer ? `/employer/${page}` : '/employer/login');
  if (/^\/interview\//i.test(pathname)) return null;

  const copyright = `© ${new Date().getFullYear()} WorkNest. All rights reserved.`;
  if (/^\/(candidate|employer|admin)(\/|$)/i.test(pathname)) {
    return (
      <footer className="footer footer--slim">
        <div className="footer__inner">{copyright}</div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__grid">
          <div className="footer__intro">
            <Brand />
            <p className="footer__about">Job search and hiring in one place, from the first application to the interview.</p>
          </div>
          <div>
            <h2>Candidates</h2>
            <ul>
              <li><Link to={forCandidate('find-job')}>Find jobs</Link></li>
              <li><Link to={forCandidate('savedjobs')}>Saved jobs</Link></li>
              <li><Link to={forCandidate('applyedjobs')}>My applications</Link></li>
            </ul>
          </div>
          <div>
            <h2>Employers</h2>
            <ul>
              <li><Link to={forEmployer('postjob')}>Post a job</Link></li>
              <li><Link to={forEmployer('applications')}>Applications</Link></li>
              <li><Link to={forEmployer('subscriptions')}>Subscription plans</Link></li>
            </ul>
          </div>
          <div>
            <h2>Sign in</h2>
            <ul>
              <li><Link to="/candidate/login">Candidate login</Link></li>
              <li><Link to="/employer/login">Employer login</Link></li>
              <li><Link to="/admin">Admin</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">{copyright}</div>
      </div>
    </footer>
  );
}

export default Footer;
