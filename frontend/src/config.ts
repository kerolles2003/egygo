// Single source of truth for backend URLs.
// VITE_API_BASE_URL must include the /api suffix, e.g. https://egygo-api.onrender.com/api
export const API_BASE_URL: string =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

// Origin of the backend (no /api) — used for Socket.IO, which would otherwise
// treat "/api" as a namespace and fail to connect.
export const SERVER_URL: string = API_BASE_URL.replace(/\/api\/?$/, '');
