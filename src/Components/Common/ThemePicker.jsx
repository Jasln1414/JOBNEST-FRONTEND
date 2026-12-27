import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Palette } from 'lucide-react';
import { THEMES, applyTheme, currentTheme } from '../../utils/themes';

// Header button that opens the "Choose your colours" pop-up.
function ThemePicker() {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState(currentTheme);
  const button = useRef(null);

  const close = () => {
    setIsOpen(false);
    button.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => event.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const choose = (id) => {
    applyTheme(id);
    setTheme(id);
  };

  return (
    <>
      <button ref={button} type="button" className="wn-icon-btn wn-theme-btn" onClick={() => setIsOpen(true)} aria-label="Change colours" title="Change colours">
        <Palette size={22} />
      </button>
      {isOpen && createPortal(
        <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && close()}>
          <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="theme-title">
            <h2 id="theme-title">Choose your colours</h2>
            <button type="button" className="close-icon" onClick={close} aria-label="Close" autoFocus>×</button>
            <div className="wn-themes">
              {THEMES.map(({ id, name, swatch }) => (
                <button key={id} type="button" className="wn-theme" aria-pressed={theme === id} onClick={() => choose(id)}>
                  <span className="wn-theme__swatch" style={{ background: swatch }} />
                  <span className="wn-theme__name">{name}{theme === id && <Check size={18} aria-hidden="true" />}</span>
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

export default ThemePicker;
