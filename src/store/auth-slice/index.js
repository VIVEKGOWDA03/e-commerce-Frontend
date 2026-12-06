import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// Initial state
const initialState = {
  isAuthenticated: false,
  isLoading: false,
  user: null,
  error: null,
  token: null,
};
const baseUrl = import.meta.env.VITE_SHOP_APP_API_BASE_URL;

// Async thunk for registration
export const registerUser = createAsyncThunk(
  "/auth/register",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/api/auth/register`, formData, {
        withCredentials: true,
      });
      return response.data; // Return the response data (e.g., success message)
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Unable to reach the server. Please try again.",
        }
      );
    }
  }
);

// Async thunk for login
export const loginUser = createAsyncThunk(
  "/auth/login",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/api/auth/login`, formData, {
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Unable to reach the server. Please try again.",
        }
      );
    }
  }
);

// Async thunk for logout
export const logoutUser = createAsyncThunk("/auth/logout", async () => {
  const response = await axios.post(
    `${baseUrl}/api/auth/logout`,
    {},
    { withCredentials: true }
  );
  return response.data;
});

// Async thunk for auth check
// export const checkAuth = createAsyncThunk("/auth/checkauth", async () => {
//   const response = await axios.get(`${baseUrl}/api/auth/check-auth`, {
//     withCredentials: true,
//     headers: {
//       "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
//       Expires: "0",
//     },
//   });
//   return response.data;
// });

export const checkAuth = createAsyncThunk("/auth/checkauth", async (token, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/api/auth/check-auth`, {
      withCredentials: true,
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Authentication check failed:", error.response?.data || error.message);
    return rejectWithValue(error.response?.data || "Authentication failed");
  }
});


// Slice for authentication
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    resetTokenAndCredentials: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register User
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        // Registering does not log the user in (no token is issued);
        // they sign in on the login page afterwards.
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message || "Registration failed";
        state.isAuthenticated = false;
      })
      // Login User
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
      })
      // .addCase(loginUser.fulfilled, (state, action) => {
      //   state.isLoading = false;
      //   state.token = action.payload.token;
      //   sessionStorage.setItem("token", JSON.stringify(action.token));
      //   state.user = action.payload.success ? action.payload.user : null;
      //   state.isAuthenticated = action.payload.success;
      // })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token || null; // Store the token in Redux state
        if (action.payload.token) {
          sessionStorage.setItem("token", action.payload.token); // Store the token in sessionStorage
        }
        state.user = action.payload.success ? action.payload.user : null;
        state.isAuthenticated = action.payload.success;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.error = action.payload?.message || "Login failed";
        state.isAuthenticated = false;
        state.token = null;
      })
      // Logout User
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.success ? action.payload.user : null;
        state.isAuthenticated = action.payload.success;
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { setUser, resetTokenAndCredentials } = authSlice.actions;
export default authSlice.reducer;
