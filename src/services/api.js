import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Required for httpOnly cookies
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  // Security: Timeout for requests
  timeout: 30000,
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Network error or timeout
      return Promise.reject({
        response: {
          data: {
            success: false,
            message: "Network error. Please check your connection.",
          },
          status: 0,
        },
      });
    }

    const { status, data } = error.response;
    const message = data?.message || "Something went wrong";
    const code = data?.code;

    // Handle specific status codes
    switch (status) {
      case 400:
        // Validation error - pass through, component handles display
        break;

      case 401:
        // Token expired or invalid
        if (code === "TOKEN_EXPIRED") {
          // Token expired - clear user state and redirect to login
          if (
            !window.location.pathname.includes("/login") &&
            !window.location.pathname.includes("/signup") &&
            !window.location.pathname.includes("/forgot-password") &&
            !window.location.pathname.includes("/reset-password")
          ) {
            // Dispatch custom event to clear auth state
            window.dispatchEvent(new CustomEvent("auth:expired"));
          }
        } else {
          // Invalid token - redirect to login
          if (
            !window.location.pathname.includes("/login") &&
            !window.location.pathname.includes("/signup")
          ) {
            window.dispatchEvent(new CustomEvent("auth:expired"));
          }
        }
        break;

      case 403:
        // Forbidden - handle specific cases
        if (code === "EMAIL_NOT_VERIFIED") {
          window.dispatchEvent(new CustomEvent("auth:verification-required"));
        } else if (code === "MFA_REQUIRED") {
          window.dispatchEvent(new CustomEvent("auth:mfa-required"));
        } else if (code === "ACCOUNT_SUSPENDED") {
          window.dispatchEvent(new CustomEvent("auth:suspended"));
        }
        break;

      case 423:
        // Account locked
        window.dispatchEvent(
          new CustomEvent("auth:locked", {
            detail: { lockTimeRemaining: data?.lockTimeRemaining },
          }),
        );
        break;

      case 429:
        // Rate limited
        window.dispatchEvent(new CustomEvent("auth:rate-limited"));
        break;
    }

    return Promise.reject(error);
  },
);

export default api;
