import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import mediaUrl from '../../utils/mediaUrl';

const COLOURS = ['#2257bf', '#0b7f70', '#6d28d9', '#a8327f', '#b4480f', '#0e6f94'];

const initialsOf = (name) => {
  const words = (name || '').trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0] || '?').slice(0, 2);
  return letters.toUpperCase();
};

// A photo or logo, or the person's or company's initials when there is none.
function Avatar({ src, name = '', size = 48, square = false, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const url = failed ? '' : mediaUrl(src);
  const colour = COLOURS[[...(name || '')].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % COLOURS.length];

  return (
    <span
      className={`wn-avatar ${square ? 'wn-avatar--square' : ''} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.36, background: url ? undefined : colour }}
    >
      {url ? (
        <img src={url} alt={name} onError={() => setFailed(true)} />
      ) : (
        <span role="img" aria-label={name || 'No photo'}>{initialsOf(name)}</span>
      )}
    </span>
  );
}

Avatar.propTypes = {
  src: PropTypes.string,
  name: PropTypes.string,
  size: PropTypes.number,
  square: PropTypes.bool,
  className: PropTypes.string,
};

export default Avatar;
