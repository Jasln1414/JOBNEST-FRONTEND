import React from 'react';
import PropTypes from 'prop-types';

const BlinkingArrow = ({ onClick }) => (
  <button type="button" className="wn-btn" onClick={onClick}>Show all jobs</button>
);

BlinkingArrow.propTypes = { onClick: PropTypes.func.isRequired };

export default BlinkingArrow;
