import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { set_Authentication } from '../Redux/Authentication/authenticationSlice';
import { set_user_basic_details } from '../Redux/UserDetails/userBasicDetailsSlice';

// Signs the person out of this browser and sends them to the given page.
const useLogout = (home = '/') => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return () => {
    localStorage.clear();
    dispatch(set_Authentication({
      name: null, email: null, isAuthenticated: false, isAdmin: false, usertype: null, userid: null,
    }));
    dispatch(set_user_basic_details({
      name: null, email: null, phone: null, profile_pic: null, user_type_id: null,
    }));
    message.success({ content: 'Logged out successfully!', duration: 3 });
    navigate(home);
  };
};

export default useLogout;
