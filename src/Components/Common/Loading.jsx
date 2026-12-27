import React from 'react';
import PropTypes from 'prop-types';

function Loading({ text = 'Loading...' }) {
  return (
    <div className="wn-loading" role="status">
      <div className="wn-spinner" />
      <p>{text}</p>
    </div>
  );
}

Loading.propTypes = { text: PropTypes.string };

export default Loading;
