import { API_URL } from '../../Api/config';
import React, { useEffect } from 'react';
import axios from '../../Api/apiClient';
import { useDispatch } from 'react-redux';
import { set_Authentication } from '../../Redux/Authentication/authenticationSlice';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import { toast } from 'react-toastify';
import useHasRole from '../../utils/useHasRole';

function AdminLogin() {
  const isAdmin = useHasRole('admin');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const baseURL = API_URL;
  
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("email", e.target.email.value);
    formData.append("password", e.target.password.value);
    
    try {
      const response = await axios.post(baseURL + '/api/account/admin/login/', formData);
      if (response.status === 200) {
        localStorage.setItem('access', response.data.access_token);
        localStorage.setItem('refresh', response.data.refresh_token);
        dispatch(
          set_Authentication({
            name: jwtDecode(response.data.access_token).name,
            email: response.data.email,
            isAuthenticated: true,
            isAdmin: response.data.isAdmin,
            usertype: response.data.user_type,
          })
        );
        navigate(response.data.isAdmin ? '/admin/home/' : '/admin/');
      }
    } catch (error) {
      console.error("Login error", error.message);
      // Older messages must not hide this one.
      toast.dismiss();
      toast.clearWaitingQueue();
      toast.error(
        error.response?.data?.message || error.response?.data?.detail || "Login failed. Please try again.",
        { position: "top-center" }
      );
    }
  };
  
  useEffect(() => {
    if (isAdmin) {
      navigate('/admin/home/');
    }
  }, [isAdmin, navigate]);
  
  return (
    <div className="main-container">
      {/* Header */}
     
      
      {/* Login Container */}
      <div className="login-container">
        <div className="login-card">
          <h3>Admin Panel Sign In</h3>
          <form className="adminlogin-form" onSubmit={handleLoginSubmit} method="POST">
            <label htmlFor="email">Email*</label>
            <input id="email" type="email" placeholder="Enter your email" required />
            
            <label htmlFor="password">Password*</label>
            <input id="password" type="password" placeholder="Enter a password" required />
            
            <button className="adminhome" type="submit">Sign In</button>
          </form>
        </div>
      </div>
      
      {/* Footer */}
    </div>
  );
}

export default AdminLogin;