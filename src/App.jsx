// src/App.js
import { API_URL } from './Api/config';
import React, { Suspense, lazy, useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider, Outlet, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios, { SESSION_EXPIRED_EVENT } from './Api/apiClient';
import { clear_Authentication } from './Redux/Authentication/authenticationSlice';
import LandingPage from "./pages/LandingPage";
import Footer from "./Components/Footer";
import { ToastContainer } from "react-toastify";
import Header from "./Components/Header";
import LoginModal from "./Components/Employer/LoginModal";
import SignupModal from "./Components/Employer/SignupModal";
import ResetPasswordModal from "./pages/comon/ResetPassword";
import ForgotPasswordModal from "./pages/comon/ForgotPassword";
import NotFound from "./Components/Common/NotFound";
import Loading from "./Components/Common/Loading";
import "react-toastify/dist/ReactToastify.css"; // Base toast styles
// import AppliedCandidatevew from "./pages/Employer/job/AppliedCandidatevew";


// Custom Toast Container Component
// Each area is downloaded when it is first opened, so the home page stays light.
const EmployerWrapper = lazy(() => import("./pages/Employer/EmployWrapper"));
import LocalCodeNotice from './Components/Common/LocalCodeNotice';
const AdminWrapper = lazy(() => import("./Components/admin/AdminWrapper"));
const CandidateWrapper = lazy(() => import("./pages/Cndidates/CandidateWrapper"));
const InterviewRoom = lazy(() => import("./Components/Interview/InterviewRoom"));

const CustomToastContainer = () => {
  return (
    <ToastContainer
      position="top-center"
      autoClose={3000} // Increased for readability
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
      limit={1} // Prevent multiple toasts
      style={{ 
        width: '400px',
        '--toastify-toast-min-height': '80px'
      }}
      closeButton={({ closeToast }) => (
        <button 
          onClick={closeToast}
          style={{
            background: 'transparent',
            border: 'none',
            padding: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            marginLeft: 'auto' // Responsive alignment
          }}
        >
          ✕
        </button>
      )}
    />
  );
};

// Conditional Header Component
const ConditionalHeader = ({ children }) => {
  const location = useLocation();
  
  return (
    <>
      {location.pathname === '/' && <Header />}
      {children}
    </>
  );
};

// Error Boundary Component
const ErrorBoundary = () => {
  return (
    <div className="wn-not-found">
      <h1>Something went wrong</h1>
      <p>Reload the page to try again.</p>
      <a href="/" className="wn-not-found__link">Go to the home page</a>
    </div>
  );
};

// AppLayout Component
const AppLayout = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [email, setEmail] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // The login can no longer be renewed: sign out and return to the login page.
  useEffect(() => {
    const handleSessionExpired = () => {
      dispatch(clear_Authentication());
      navigate(window.location.pathname.startsWith('/admin') ? '/admin' : '/');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [dispatch, navigate]);

  useEffect(() => {
    axios.get(`${API_URL}/get-csrf-token/`)
      .then(response => {
        axios.defaults.headers.common['X-CSRFToken'] = response.data.csrfToken;
        document.cookie = `csrftoken=${response.data.csrfToken}; path=/`;
        console.log('CSRF token set successfully');
      })
      .catch(error => {
        console.error('Error fetching CSRF token:', error);
      });
  }, []);

  const toggleLoginModal = () => {
    setShowLoginModal(!showLoginModal);
    if (showSignupModal) setShowSignupModal(false);
  };

  const toggleSignupModal = () => {
    setShowSignupModal(!showSignupModal);
    if (showLoginModal) setShowLoginModal(false);
  };

  const switchToSignup = () => {
    setShowLoginModal(false);
    setShowSignupModal(true);
  };

  const switchToLogin = () => {
    setShowSignupModal(false);
    setShowLoginModal(true);
  };

  const handleOtpSuccess = () => {
    console.log("OTP verification successful in AppLayout");
    setShowResetPasswordModal(true);
    setShowForgotPasswordModal(false);
  };

  return (
    <>
      <CustomToastContainer />
      <LocalCodeNotice />
      <ConditionalHeader>
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </ConditionalHeader>
      <Footer />

      <LoginModal
        isOpen={showLoginModal}
        onClose={toggleLoginModal}
        switchToSignup={switchToSignup}
        toggleLoginModal={toggleLoginModal}
      />
      <SignupModal
        isOpen={showSignupModal}
        onClose={toggleSignupModal}
        switchToLogin={switchToLogin}
      />
      <ForgotPasswordModal
        isOpen={showForgotPasswordModal}
        closeModal={() => setShowForgotPasswordModal(false)}
        onOtpSuccess={handleOtpSuccess}
        setEmail={setEmail}
      />
      <ResetPasswordModal
        isOpen={showResetPasswordModal}
        closeModal={() => setShowResetPasswordModal(false)}
        email={email}
      />
    </>
  );
};

// Router Configuration
const router = createBrowserRouter([
  { 
    path: "/", 
    element: <AppLayout />, 
    errorElement: <ErrorBoundary />,
    children: [
      { path: "/", element: <LandingPage /> },
      // Login forms are pop-ups on the landing page; these addresses open them.
      { path: "/login", element: <Navigate to="/" replace /> },
      { path: "/candidate/login", element: <Navigate to="/" replace state={{ login: "candidate" }} /> },
      { path: "/employer/login", element: <Navigate to="/" replace state={{ login: "employer" }} /> },
      { path: "/admin/login", element: <Navigate to="/admin" replace /> },
      { path: "/employer/*", element: <EmployerWrapper /> },
      { path: "/admin/*", element: <AdminWrapper /> },
      { path: "/candidate/*", element: <CandidateWrapper /> },
      // Passwords are reset with an e-mailed code in the login pop-up, not a link.
      { path: "/reset_password/:id", element: <Navigate to="/" replace state={{ login: "candidate" }} /> },
      { path: "/interview/:id", element: <InterviewRoom /> },
      // { path: "/appstatus", element: <AppliedCandidatevew /> },
      { path: "*", element: <NotFound /> }
    ]
  }
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;