// import React,{useEffect} from 'react'
// import {Routes,Route,useNavigate} from 'react-router-dom'
// import EmpHome from './EmployerHome'
// import EmployerHeader from './EmployerHeader'
// import { useDispatch,useSelector } from 'react-redux';
// import isAuthUser from '../../utils/isAuthUser'
// import { set_Authentication } from '../../Redux/Authentication/authenticationSlice'
// import { set_user_basic_details } from '../../Redux/UserDetails/userBasicDetailsSlice'
// import axios from 'axios'
// import EmpProfileCreation from './EmployerProfile'
// import PostJob from './PostJob'
// import EmpProfile from './EmployerProfile';
// import EmployerProfileView from './EmpProfileView';
// import JobDetail from './job/jobdetail';
// import Applications from './job/AppliedJobs';
// //import Chat from '../Employer/utilities/Message/Chat';





// function EmployerWrapper() {
//   const navigate=useNavigate()
//   const baseURL = 'http://127.0.0.1:8000';
//   const token = localStorage.getItem('access'); 
//   const dispatch =useDispatch()
//   const authentication_user = useSelector(state => state.authentication_user);

//   const checkAuth = async () =>{
//     const isAuthenticated = await isAuthUser();
//     if (isAuthenticated.name){
//       try{
//           const responce = await axios.get(baseURL+'api/account/user/details',{
//             headers:{
//               'authorization': `Bearer ${token}`,
//               'Accept' : 'application/json',
//               'Content-Type': 'application/json'
//             }
//           })
//           if(responce.status == 200){
//             dispatch(
//               set_Authentication({
//                 name:responce.data.data.full_name,
//                 email:responce.data.data.email,
//                 isAuthenticated:true,
//                 usertype:responce.data.data.usertype,
//               })
//             )
//             dispatch(
//               set_user_basic_details({
//                 profile_pic : responce.data.user_data.profile_pic,
//                 user_type_id : responce.data.user_data.id,
                
//               })
//             )
            
//           }
//       }
//       catch(error){
//       }
//     }
//     else{
//       navigate('/')
//     }
//   };


//   useEffect(() => {
    
//       checkAuth();
    
    
  
//   }, [authentication_user])

//   return (
//     <div>
//       <EmployerHeader/>
//       <Routes>
       
//         <Route path='/EmpHome' element={<EmpHome/>}></Route>
//         <Route path='/profile_creation' element={<EmpProfileCreation/>} ></Route>
//         <Route path='/profile' element={<EmployerProfileView/>}></Route>
//         <Route path='/postjob' element={<PostJob/>}></Route>
//         <Route path='/jobdetail/:jobId' element={<JobDetail/>} ></Route>
//         <Route path='/applications' element={<Applications/>}></Route>
//         {/* <Route path='/chat' element={<Chat/>}></Route> */}
       
        
        

//       </Routes>
      
      
//     </div>
//   )
// }

// export default EmployerWrapper





import { API_URL } from '../../Api/config';
import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import EmpHome from './EmployerHome';
import EmployerHeader from './EmployerHeader';
import SideBar from './SideBar';
import useLogout from '../../utils/useLogout';
import { useDispatch, useSelector } from 'react-redux';
import isAuthUser from '../../utils/isAuthUser';
import { set_Authentication } from '../../Redux/Authentication/authenticationSlice';
import { set_user_basic_details } from '../../Redux/UserDetails/userBasicDetailsSlice';
import axios from '../../Api/apiClient';
import useHasRole from '../../utils/useHasRole';
import EmpProfileCreation from './EmployerProfile';
import PostJob from './PostJob';
import EmpProfile from './EmployerProfile';
import EmployerProfileView from './EmpProfileView';
import JobDetail from './job/jobdetail';
import Applications from './job/AppliedJobs';
import SubscriptionPlans from '../../Components/Subscription/SubscriptionPlans';
import Schedules from '../../Components/Interview/EmployerInterviewSchedule';
import NotFound from '../../Components/Common/NotFound';
import Loading from '../../Components/Common/Loading';

const PROFILE_FORM = '/employer/profile_creation';

function EmployerWrapper() {
  const navigate = useNavigate();
  const baseURL = API_URL;
  const token = localStorage.getItem('access');

  const isEmployer = useHasRole('employer');
  const dispatch = useDispatch();
  const logout = useLogout();
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const authentication_user = useSelector(state => state.authentication_user);

  const checkAuth = async () => {
    const isAuthenticated = await isAuthUser();
    if (isAuthenticated.name) {
      try {
        const responce = await axios.get(baseURL + '/api/account/user/details', {
          headers: {
            'authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });
        if (responce.status == 200) {
          dispatch(
            set_Authentication({
              ...authentication_user,
              name: responce.data.data.full_name,
              email: responce.data.data.email,
              isAuthenticated: true,
              usertype: responce.data.data.user_type,
              profile_completed: responce.data.user_data.completed === true,
            })
          );
          dispatch(
            set_user_basic_details({
              profile_pic: responce.data.user_data.profile_pic,
              user_type_id: responce.data.user_data.id,
            })
          );
        }
      }
      catch (error) {
        console.error('Error loading the employer details:', error.message);
      }
    }
    else {
      navigate('/');
    }
  };

  useEffect(() => {
    if (isEmployer) checkAuth().finally(() => setIsChecked(true));
  }, [isEmployer]);

  if (!isEmployer) return <Navigate to="/" replace />;
  if (!isChecked) return <Loading />;

  // Until the company profile is complete, only its form can be opened.
  if (!authentication_user.profile_completed) {
    if (pathname.replace(/\/+$/, '') !== PROFILE_FORM) return <Navigate to={PROFILE_FORM} replace />;
    return (
      <div>
        <EmployerHeader onMenu={() => {}} onLogout={logout} locked />
        <main className="wn-page"><EmpProfileCreation /></main>
      </div>
    );
  }

  return (
    <div>
      <EmployerHeader onMenu={() => setIsMenuOpen(true)} onLogout={logout} />
      <div className="wn-shell">
      <SideBar open={isMenuOpen} onClose={() => setIsMenuOpen(false)} onLogout={logout} />
      <main className="wn-main">
      <Routes>
        <Route path='/EmpHome' element={<EmpHome />}></Route>
        <Route path='/profile_creation' element={<EmpProfileCreation />}></Route>
        <Route path='/profile' element={<EmployerProfileView />}></Route>
        <Route path='/postjob' element={<PostJob />}></Route>
        <Route path='/jobdetail/:jobId' element={<JobDetail />}></Route>
        <Route path='/applications' element={<Applications />}></Route>
        {/* <Route path='/appstatus' element={<AppliedCandidatevew />}></Route>
        */}
        <Route path='/shedules' element={<Schedules/>}></Route>
        {/* <Route path='/chat' element={<Chat/>}></Route> */}
        
        {/* Add the new route for subscription plans */}
        <Route path='/subscriptions' element={<SubscriptionPlans />}></Route>
        <Route index element={<Navigate to="/employer/EmpHome" replace />}></Route>
        <Route path='*' element={<NotFound home="/employer/EmpHome" homeLabel="Go to your dashboard" />}></Route>
      </Routes>
      </main>
      </div>
    </div>
  );
}

export default EmployerWrapper;