import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { Link, NavLink } from 'react-router-dom';
import { Dropdown } from 'antd';
import { Menu, X } from 'lucide-react';
import NotificationBell from '../../Components/Notification/NotificationBell';
import Avatar from '../../Components/Common/Avatar';
import Brand from '../../Components/Common/Brand';
import ThemePicker from '../../Components/Common/ThemePicker';
import useLogout from '../../utils/useLogout';

const LINKS = [
  { to: '/candidate/find-job', text: 'Home' },
  { to: '/candidate/savedjobs', text: 'Saved Jobs' },
  { to: '/candidate/applyedjobs', text: 'Applied Jobs' },
  { to: '/candidate/shedules', text: 'Interviews' },
  { to: '/candidate/resume-check', text: 'Resume Check' },
];

// locked: the profile is not complete yet, so there is nothing to open except Logout.
function CandidateHeader({ locked = false }) {
  const userBasicDetails = useSelector((state) => state.user_basic_details || {});
  const name = useSelector((state) => state.authentication_user.name) || 'Candidate';
  const [isNavOpen, setIsNavOpen] = useState(false);
  const logout = useLogout();

  const items = [
    ...(locked ? [] : [
    ...LINKS.map(({ to, text }) => ({ label: <Link to={to}>{text}</Link>, key: to })),
    { label: <Link to="/candidate/profile">Profile</Link>, key: 'profile' },
    { label: <Link to="/candidate/plans">My Plan</Link>, key: 'plans' },
    { type: 'divider' },
    ]),
    { label: <button type="button" onClick={logout} className="dropdown-logout-btn">Logout</button>, key: 'logout' },
  ];

  return (
    <header className="wn-header wn-header--site">
      <div className="wn-header__inner">
        <Brand />
        <ThemePicker />
        <nav className={`wn-nav ${isNavOpen ? 'is-open' : ''}`} aria-label="Main menu">
          {!locked && LINKS.map(({ to, text }) => (
            <NavLink key={to} to={to} onClick={() => setIsNavOpen(false)}>{text}</NavLink>
          ))}
        </nav>
        {!locked && <NotificationBell />}
        <Dropdown menu={{ items }} trigger={['click']}>
          <button type="button" className="wn-account" aria-label="Account menu">
            <Avatar src={userBasicDetails.profile_pic} name={name} size={40} />
            <span className="wn-account__name">{name}</span>
          </button>
        </Dropdown>
        <button
          type="button"
          className="wn-icon-btn wn-nav-toggle"
          onClick={() => setIsNavOpen(!isNavOpen)}
          aria-expanded={isNavOpen}
          aria-label="Menu"
        >
          {isNavOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
}

CandidateHeader.propTypes = { locked: PropTypes.bool };

export default CandidateHeader;
