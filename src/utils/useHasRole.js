import { useSelector } from 'react-redux';

// True when the signed-in user has this role: 'admin', 'employer' or 'candidate'.
// This only decides which pages to show; the backend checks every request itself.
const useHasRole = (role) => {
  const user = useSelector((state) => state.authentication_user);
  if (!user.isAuthenticated || !localStorage.getItem('access')) return false;
  return role === 'admin' ? user.isAdmin === true : user.usertype === role;
};

export default useHasRole;
