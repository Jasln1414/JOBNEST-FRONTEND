import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { LogOut } from 'lucide-react';

// The side menu of the employer and admin areas: a column on wide screens, a drawer below 1024px.
function SideMenu({ label, links, onLogout, open, onClose, children }) {
  const { pathname } = useLocation();
  useEffect(() => { onClose(); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open, onClose]);

  return (
    <>
      <nav className={`wn-side ${open ? 'is-open' : ''}`} aria-label={label}>
        {children}
        {links.map(({ to, text, icon: Icon }) => (
          <NavLink key={to} to={to} className="wn-side__link">
            <Icon aria-hidden="true" />
            {text}
          </NavLink>
        ))}
        <button type="button" className="wn-side__link wn-side__out" onClick={onLogout}>
          <LogOut aria-hidden="true" />
          Sign Out
        </button>
      </nav>
      {open && <button type="button" className="wn-side__shade" aria-label="Close menu" onClick={onClose} />}
    </>
  );
}

SideMenu.propTypes = {
  label: PropTypes.string.isRequired,
  links: PropTypes.arrayOf(PropTypes.shape({
    to: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    icon: PropTypes.elementType.isRequired,
  })).isRequired,
  onLogout: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export default SideMenu;
