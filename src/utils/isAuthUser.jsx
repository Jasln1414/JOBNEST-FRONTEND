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
    console.log('Starting authentication check...');
    const accessToken = localStorage.getItem("access");
    const refreshToken = localStorage.getItem("refresh");

    console.log('Stored Tokens:', {
        access: !!accessToken,
        refresh: !!refreshToken
    });

    if (!accessToken || !refreshToken) {
        console.warn('No tokens found');
        return { 'name': null, 'isAuthenticated': false };
    }

    try {
        const currentTime = Date.now() / 1000;
        let decoded = jwtDecode(accessToken);

        console.log('Token Decode Details:', {
            name: decoded.name,
            user_id: decoded.user_id,
            exp: new Date(decoded.exp * 1000),
            current: new Date(),
            isExpired: decoded.exp <= currentTime
        });

        if (decoded.exp > currentTime) {
            return {
                'name': decoded.name || 'User',
                'isAuthenticated': true,
                'id': decoded.user_id
            };
        }

        console.log('Token expired, attempting refresh');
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