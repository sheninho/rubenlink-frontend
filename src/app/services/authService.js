// services/authService.js
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL

export const WS_ENDPOINTS = {
    TRIAL_EXPIRATION: `${WS_BASE_URL}/trial/expiration/`,
    USER_NOTIFICATIONS: `${WS_BASE_URL}/notifications/`
};

if (!API_URL) {
    throw new Error('API_URL environment variable is not defined');
}
if (!WS_BASE_URL) {
    throw new Error('WS_BASE_URL environment variable is not defined');
}