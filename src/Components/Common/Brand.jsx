import React from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import logo from '../../assets/logo-mark.png';

function Brand({ to = '/' }) {
  return (
    <Link to={to} className="wn-brand">
      <img src={logo} alt="" />
      WorkNest
    </Link>
  );
}

Brand.propTypes = { to: PropTypes.string };

export default Brand;
