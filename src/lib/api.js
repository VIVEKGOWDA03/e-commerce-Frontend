import axios from "axios";

/**
 * The one axios instance the whole app uses.
 *
 * The backend requires `Authorization: Bearer <token>` on every protected
 * route (cart, address, orders, writing reviews, all of /admin). Adding the
 * header here, once, means no slice has to remember it.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_SHOP_APP_API_BASE_URL,
  timeout: 15000, // never let a request hang forever
});

// REQUEST: attach the token to every outgoing call.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// RESPONSE: one place that reacts to "your session is no longer valid".
//
// The slices import api.js and the store imports the slices, so api.js must
// not import the store (that would be a circular import). Instead main.jsx
// registers a callback with setUnauthorizedHandler once the store exists.
let onUnauthorized = () => {};

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = typeof handler === "function" ? handler : () => {};
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    // A failed login is not an expired session, so never log out for it.
    const isLoginCall = url.includes("/api/auth/login");

    if (error.response?.status === 401 && !isLoginCall) {
      onUnauthorized();
    }
    // Still reject, so each thunk's own error handling keeps working.
    return Promise.reject(error);
  }
);

export default api;
