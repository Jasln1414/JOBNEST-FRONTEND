import { jwtDecode } from 'jwt-decode';
import { refreshAccessToken } from '../Api/apiClient';

const updateUserToken = async () => {
    const access = await refreshAccessToken();
    if (!access) {
        return { 'name': null, 'isAuthenticated': false };
    }
    const decoded = jwtDecode(access);
    return {
        'name': decoded.name || 'User',
        'isAuthenticated': true,
        'id': decoded.user_id
    };
};

const isAuthUser = async () => {
    const accessToken = localStorage.getItem("access");
    const refreshToken = localStorage.getItem("refresh");


    if (!accessToken || !refreshToken) {
        console.warn('No tokens found');
        return { 'name': null, 'isAuthenticated': false };
    }

    try {
        const currentTime = Date.now() / 1000;
        let decoded = jwtDecode(accessToken);


        if (decoded.exp > currentTime) {
            return {
                'name': decoded.name || 'User',
                'isAuthenticated': true,
                'id': decoded.user_id
            };
        }

        return await updateUserToken();

    } catch (error) {
        console.error('Authentication Check Error:', {
            message: error.message,
            name: error.name
        });
        return await updateUserToken();
    }
};

export default isAuthUser;