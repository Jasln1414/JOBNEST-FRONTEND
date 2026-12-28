





import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminHome from '../../pages/Admin/AdminHome';
import AdminLogin from '../../pages/Admin/AdminLogin';
import { useDispatch, useSelector } from 'react-redux';
import axios from '../../Api/apiClient';
import { set_Authentication } from '../../Redux/Authentication/authenticationSlice';
import isAuthAdmin from '../../utils/isAuthAdmin';
import useHasRole from '../../utils/useHasRole';
import NotFound from '../Common/NotFound';
import AdminHeader from './AdminHeader';
import Sidebar from './utilities/AdminSideBar';
import useLogout from '../../utils/useLogout';
import Cdetails from '../../pages/Admin/CandidateDetails';
import EmployerList from '../../pages/Admin/EmployerList';
import CandidateList from '../../pages/Admin/CadidatesList';
import Edetails from '../../pages/Admin/EmployerDetails';
//import '../../Styles/EmpHome.css';
import AdminJobView from '../../pages/Admin/PostedJobs';
import AdminJobDetail from '../../pages/Admin/PostedJobDetails';
import Reports from '../../pages/Admin/Reports';
import SubscriptionPlanManager from '../../pages/Admin/AddPlan';

function AdminWrapper() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isAdmin = useHasRole('admin');
  const logout = useLogout('/admin');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const showMenu = isAdmin && !/^\/admin\/?$/i.test(location.pathname); // not on the sign-in page
  const authentication_user = useSelector((state) => state.authentication_user);
  const token = localStorage.getItem('access');

  const checkAuthAndFetchUserData = async () => {
    try {
      const isAuthenticated = await isAuthAdmin();
      dispatch(
        set_Authentication({
          ...authentication_user,
          name: isAuthenticated.name,
          isAuthenticated: isAuthenticated.isAuthenticated,
        })
      );
    } catch {
      // not signed in: the sign-in page is shown
    }
  };

  useEffect(() => {
    if (isAdmin && !authentication_user.name) {
      checkAuthAndFetchUserData();
    }
  }, []);

  const getHeaderTitle = () => {
    const path = location.pathname.endsWith('/')
      ? location.pathname.slice(0, -1)
      : location.pathname;

    if (path.startsWith('/admin/cdetails/')) return 'Candidate Details';
    if (path.startsWith('/admin/edetails/')) return 'Employer Details';
    if (path.startsWith('/admin/jobDetailList/')) return 'Job Details';

    switch (path) {
      case '/admin/clist':
        return 'Candidate List';
      case '/admin/elist':
        return 'Employer List';
      // case '/admin/home':
      //   return 'Dashboard';
      case '/admin/jobList':
        return 'Posted Jobs';
      case '/admin/reports':
        return 'Sales Reports';
      case '/admin/subplan':
        return 'Subscription Plans';
      case '/admin/home':
        return 'Admin Dashboard';
      default:
        return 'Admin Panel';
    }
  };

  return (
    <div>
      <AdminHeader
        onMenu={showMenu ? () => setIsMenuOpen(true) : undefined}
        onLogout={showMenu ? logout : undefined}
      />
      <div className="wn-shell">
      {showMenu && <Sidebar open={isMenuOpen} onClose={() => setIsMenuOpen(false)} onLogout={logout} />}
      <main className="wn-main">
        {showMenu && <h1 className="wn-page-title">{getHeaderTitle()}</h1>}
        <Routes>
          <Route path="/" element={<AdminLogin />} />
          {isAdmin ? (
            <>
              <Route path="/home" element={<AdminHome />} />
              <Route path="/clist" element={<CandidateList />} />
              <Route path="/elist" element={<EmployerList />} />
              <Route path="/cdetails/:id" element={<Cdetails />} />
              <Route path="/edetails/:id" element={<Edetails />} />
              <Route path="/jobList" element={<AdminJobView />} />
              <Route path="/jobDetailList/:id" element={<AdminJobDetail />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/subplan" element={<SubscriptionPlanManager  />} />
              <Route path="*" element={<NotFound home="/admin/home" homeLabel="Go to the dashboard" />} />
            </>
          ) : (
            <Route path="*" element={<Navigate to="/admin" replace />} />
          )}
        </Routes>
      </main>
      </div>
    </div>
  );
}

export default AdminWrapper;