import { store } from "../Redux/store.js";
import { logout, updateAccessToken } from "../Redux/authSlice.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Track if we're currently refreshing to prevent multiple refresh calls
let isRefreshing = false;
let failedQueue = [];

// Process queued requests after token refresh
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Refresh the access token using refresh token (stored in httpOnly cookie)
const refreshAccessToken = async () => {
  try {
    const response = await fetch(`${BASE_URL}/api/v1/user/refresh-token`, {
      method: "POST",
      credentials: "include", // Important: sends the httpOnly refresh token cookie
    });

    if (!response.ok) {
      throw new Error("Refresh token expired or invalid");
    }

    const data = await response.json();

    if (data.success && data.accessToken) {
      // Update localStorage
      const auth = JSON.parse(localStorage.getItem("auth"));
      if (auth) {
        auth.accessToken = data.accessToken;
        if (auth.user) {
          auth.user.accessToken = data.accessToken;
        }
        localStorage.setItem("auth", JSON.stringify(auth));
      }

      // Update Redux store
      store.dispatch(updateAccessToken(data.accessToken));

      return data.accessToken;
    }

    throw new Error("Failed to refresh token");
  } catch (error) {
    console.error("Token refresh failed:", error);
    throw error;
  }
};

// Handle logout
const handleLogout = () => {
  localStorage.removeItem("auth");
  store.dispatch(logout());
  window.location.href = "/login";
};

export const fetchWrapper = async (url, method = "GET", body = null, isFormData = false) => {
  // Get current access token
  const getAccessToken = () => {
    const auth = JSON.parse(localStorage.getItem("auth"));
    return auth?.accessToken || auth?.user?.accessToken;
  };

  // Build request options
  const buildOptions = (token) => {
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    // Don't set Content-Type for FormData — browser sets it automatically with boundary
    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    const options = {
      method,
      headers,
      credentials: "include",
    };

    if (body && !["GET", "HEAD"].includes(method.toUpperCase())) {
      options.body = isFormData ? body : JSON.stringify(body);
    }

    return options;
  };

  try {
    const accessToken = getAccessToken();
    const options = buildOptions(accessToken);

    let response = await fetch(`${BASE_URL}${url}`, options);

    // If 401, try to refresh the token
    if (response.status === 401) {
      // If already refreshing, wait for it to complete
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            // Retry original request with new token
            const newOptions = buildOptions(newToken);
            return fetch(`${BASE_URL}${url}`, newOptions);
          })
          .then((retryResponse) => {
            if (!retryResponse.ok) {
              return retryResponse.json().then((data) => {
                throw data;
              });
            }
            return retryResponse.json();
          });
      }

      isRefreshing = true;

      try {
        // Attempt to refresh the token
        const newToken = await refreshAccessToken();
        isRefreshing = false;
        processQueue(null, newToken);

        // Retry the original request with new token
        const newOptions = buildOptions(newToken);
        response = await fetch(`${BASE_URL}${url}`, newOptions);
      } catch (refreshError) {
        isRefreshing = false;
        processQueue(refreshError, null);

        // Refresh failed — logout user
        handleLogout();
        throw new Error("Session expired. Please login again.");
      }
    }

    // Handle 403 (Refresh token expired/invalid)
    if (response.status === 403) {
      handleLogout();
      throw new Error("Session expired. Please login again.");
    }

    const data = await response.json();

    if (!response.ok) {
      throw data;
    }

    return data;
  } catch (error) {
    console.error("FetchWrapper Error:", error);
    throw error;
  }
};