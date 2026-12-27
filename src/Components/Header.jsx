import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import CandidateLoginModal from "./Candidates/LoginModal";
import CandidateSignupModal from "./Candidates/SignupModal";
import EmployerLoginModal from "./Employer/LoginModal";
import EmployerSignupModal from "./Employer/SignupModal";
import useHasRole from "../utils/useHasRole";
import Brand from "./Common/Brand";
import ThemePicker from "./Common/ThemePicker";

const MODALS = {
  candidate: { Login: CandidateLoginModal, Signup: CandidateSignupModal },
  employer: { Login: EmployerLoginModal, Signup: EmployerSignupModal },
};

const Header = () => {
  const [modal, setModal] = useState(null); // e.g. { role: 'candidate', view: 'login' }
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isCandidate = useHasRole('candidate');
  const isEmployer = useHasRole('employer');
  const requestedLogin = location.state?.login; // 'candidate' or 'employer', set by the login routes

  useEffect(() => {
    if (!requestedLogin) return;
    setModal({ role: requestedLogin, view: 'login' });
    navigate('/', { replace: true, state: null }); // so a page refresh does not reopen it
  }, [requestedLogin, navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) setIsMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const open = (role, view) => {
    setModal({ role, view });
    setIsMobileMenuOpen(false);
  };
  const close = () => setModal(null);
  const { Login, Signup } = modal ? MODALS[modal.role] : {};

  return (
    <>
      <header className="wn-header wn-header--site" ref={headerRef}>
        <div className="wn-header__inner">
          <Brand />
          <ThemePicker />
          <nav className={`wn-nav ${isMobileMenuOpen ? 'is-open' : ''}`} aria-label="Main menu">
            {isCandidate || isEmployer ? (
              <Link to={isCandidate ? '/candidate/find-job' : '/employer/EmpHome'} className="wn-btn wn-nav__cta">
                {isCandidate ? 'My jobs' : 'My dashboard'}
              </Link>
            ) : (
              <>
                <button type="button" className="wn-btn wn-btn--ghost" onClick={() => open('candidate', 'login')}>
                  Candidate Login
                </button>
                <button type="button" className="wn-btn" onClick={() => open('employer', 'login')}>
                  Employer Login
                </button>
              </>
            )}
          </nav>
          <button
            type="button"
            className="wn-icon-btn wn-nav-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {modal && (
        <>
          <Login
            isOpen={modal.view === 'login'}
            onClose={close}
            switchToSignup={() => open(modal.role, 'signup')}
          />
          <Signup
            isOpen={modal.view === 'signup'}
            onClose={close}
            switchToLogin={() => open(modal.role, 'login')}
          />
        </>
      )}
    </>
  );
};

export default Header;
