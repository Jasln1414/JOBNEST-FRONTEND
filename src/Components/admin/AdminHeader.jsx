import React from 'react';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { Dropdown } from 'antd';
import { Menu } from 'lucide-react';
import Avatar from '../Common/Avatar';
import Brand from '../Common/Brand';
import ThemePicker from '../Common/ThemePicker';

// Without onMenu and onLogout (the sign-in page) only the logo is shown.
function AdminHeader({ onMenu, onLogout }) {
  const name = useSelector((state) => state.authentication_user.name) || 'Admin';
  const items = [
    { label: <button type="button" onClick={onLogout} className="dropdown-logout-btn">Logout</button>, key: 'logout' },
  ];

  return (
    <header className="wn-header">
      <div className="wn-header__inner">
        {onMenu && (
          <button type="button" className="wn-icon-btn wn-menu-btn" onClick={onMenu} aria-label="Open menu">
            <Menu size={24} />
          </button>
        )}
        <Brand />
        <ThemePicker />
        {onLogout && (
          <Dropdown menu={{ items }} trigger={['click']}>
            <button type="button" className="wn-account" aria-label="Account menu">
              <Avatar name={name} size={40} />
              <span className="wn-account__name">{name}</span>
            </button>
          </Dropdown>
        )}
      </div>
    </header>
  );
}

AdminHeader.propTypes = {
  onMenu: PropTypes.func,
  onLogout: PropTypes.func,
};

export default AdminHeader;
