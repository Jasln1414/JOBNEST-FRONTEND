import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { Dropdown } from 'antd';
import { Menu } from 'lucide-react';
import NotificationBell from '../../Components/Notification/NotificationBell';
import Avatar from '../../Components/Common/Avatar';
import Brand from '../../Components/Common/Brand';
import ThemePicker from '../../Components/Common/ThemePicker';

// locked: the profile is not complete yet, so there is nothing to open except Logout.
function EmployerHeader({ onMenu, onLogout, locked = false }) {
  const userBasicDetails = useSelector((state) => state.user_basic_details || {});
  const authentication = useSelector((state) => state.authentication_user);
  const [userId, setUserId] = useState(localStorage.getItem('user_id') || null);
  const name = authentication?.name || userBasicDetails?.name || 'Employer';

  useEffect(() => {
    const newUserId = authentication?.userid || userBasicDetails?.user_type_id || localStorage.getItem('user_id');
    if (newUserId && newUserId !== userId) {
      setUserId(newUserId);
      localStorage.setItem('user_id', newUserId);
    }
  }, [authentication, userBasicDetails, userId]);

  const items = [
    ...(locked ? [] : [
    { label: <Link to="/employer/EmpHome">Home</Link>, key: '0' },
    { label: <Link to="/employer/postjob">Post Job</Link>, key: '1' },
    { label: <Link to="/employer/applications">Applications</Link>, key: '2' },
    { label: <Link to="/employer/profile">Profile</Link>, key: '5' },
    { label: <Link to="/employer/subscriptions">Subscription Plans</Link>, key: '6' },
    { type: 'divider' },
    ]),
    { label: <button type="button" onClick={onLogout} className="dropdown-logout-btn">Logout</button>, key: '7' },
  ];

  return (
    <header className="wn-header">
      <div className="wn-header__inner">
        {!locked && (
          <button type="button" className="wn-icon-btn wn-menu-btn" onClick={onMenu} aria-label="Open menu">
            <Menu size={24} />
          </button>
        )}
        <Brand />
        <ThemePicker />
        {!locked && <NotificationBell />}
        <Dropdown menu={{ items }} trigger={['click']}>
          <button type="button" className="wn-account" aria-label="Account menu">
            <Avatar src={userBasicDetails.profile_pic} name={name} size={40} />
            <span className="wn-account__name">{name}</span>
          </button>
        </Dropdown>
      </div>
    </header>
  );
}

EmployerHeader.propTypes = {
  onMenu: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
  locked: PropTypes.bool,
};

export default EmployerHeader;
