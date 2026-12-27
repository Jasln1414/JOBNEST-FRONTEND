import { jwtDecode } from "jwt-decode";
import { refreshAccessToken } from '../Api/apiClient';

// Define the base URL with a fallback

// Function to update the access token using the refresh token
const updateUserToken = async () => {
    const access = await refreshAccessToken();
    if (!access) {
        return { name: null, isAuthenticated: false };
    }
    return { name: jwtDecode(access).name, isAuthenticated: true };
};

const isAuthUser = async () => {
    const accessToken = localStorage.getItem("access");

    // If no access token is found, the user is not authenticated
    if (!accessToken) {
        return { name: null, isAuthenticated: false };
    }

    // Decode the access token to check its expiration
    const decoded = jwtDecode(accessToken);
    const currentTime = Date.now() / 1000;

    if (decoded.exp > currentTime) {
        // Token is still valid
        return { name: decoded.name, isAuthenticated: true };
    } else {
        // Token is expired, try to refresh it
        const updateSuccess = await updateUserToken();
        return updateSuccess;
    }
};

export default isAuthUser;