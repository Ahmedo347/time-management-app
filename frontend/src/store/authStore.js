import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import axios from 'axios'; // Import axios to potentially use it here or in actions

// Define the base URL for the backend API
const API_BASE_URL = 'http://localhost:8000/api'; // Adjust if backend runs elsewhere

// Create an Axios instance for API calls (can be moved to a dedicated api service file)
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token
apiClient.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for handling token expiry and refresh
apiClient.interceptors.response.use(
  (response) => response, // Pass through successful responses
  (error) => {
    const { config, response: errResponse } = error;

    if (errResponse?.status === 401) {
      const backendErrorDetail = errResponse.data?.detail || "";
      if (backendErrorDetail.toLowerCase().includes("token not valid for any token type")) {
        useAuthStore.setState({
          error: "Your session has timed out. Please log in again.",
          isAuthenticated: false,
          accessToken: null,
          refreshToken: null,
          user: null,
          isLoading: false
        });
      } else {
        // For other 401 errors
        useAuthStore.setState({
          error: backendErrorDetail || "Authentication failed. Please log in again.",
          isAuthenticated: false,
          accessToken: null,
          refreshToken: null,
          user: null,
          isLoading: false
        });
      }
    }
    return Promise.reject(error);
  }
);

export const useAuthStore = create(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (username, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.post('/login/', { username, password });
          const { access, refresh } = response.data;
          set({ accessToken: access, refreshToken: refresh, isAuthenticated: true, isLoading: false });
          // Fetch user profile after successful login
          get().fetchUserProfile();
        } catch (error) {
          console.error("Login failed:", error.response?.data || error.message);
          let displayError = "Login failed. Please try again."; // Default user-friendly message
          if (error.response?.data?.detail === "No active account found with the given credentials") {
            displayError = "Username or password is incorrect. Please try again.";
          } else if (typeof error.response?.data === 'string') {
            displayError = error.response.data;
          } else if (error.response?.data?.detail) {
            displayError = error.response.data.detail;
          } // Can add more specific checks if needed
          
          set({ error: displayError, isLoading: false, isAuthenticated: false });
          throw error; // Re-throw error to be caught in the component if needed, or adjust as per UI needs
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          // API endpoint expects: username, password, password2, email, first_name, last_name
          await apiClient.post('/register/', userData);
          set({ isLoading: false });
          // Optionally log the user in automatically after registration
          // await get().login(userData.username, userData.password);
        } catch (axiosError) {
          console.error('Registration failed:', axiosError.response?.data || axiosError.message);
          let displayError = "Registration failed. Please try again."; // Default
          const backendError = axiosError.response?.data;

          if (backendError && typeof backendError === 'object') {
            // Check for Django REST framework like errors: {"field_name": ["message1"], ...} or {"detail": "message"}
            if (typeof backendError.detail === 'string') {
              displayError = backendError.detail;
            } else {
              const fieldErrorKeys = Object.keys(backendError);
              if (fieldErrorKeys.length > 0) {
                const firstFieldName = fieldErrorKeys[0];
                const firstFieldMessages = backendError[firstFieldName];
                if (Array.isArray(firstFieldMessages) && firstFieldMessages.length > 0) {
                  displayError = firstFieldMessages[0]; 
                } else {
                  displayError = JSON.stringify(backendError); 
                }
              } else { 
                  displayError = JSON.stringify(backendError);
              }
            }
          } else if (typeof backendError === 'string') {
            displayError = backendError;
          }
          
          set({ error: displayError, isLoading: false });
          throw axiosError; 
        }
      },

      logout: () => {
        set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false, error: null });
        // No backend call needed for simple JWT logout, just clear tokens
      },

      fetchUserProfile: async () => {
        const { isAuthenticated } = get();
        if (!isAuthenticated) return; // Don't fetch if not logged in
        
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.get('/profile/');
          set({ user: response.data, isLoading: false });
        } catch (error) {
          console.error('Failed to fetch user profile:', error.response?.data || error.message);
          // The interceptor handles setting the authStore.error and logging out for 401s.
          // So, we might not need to set a generic 'Failed to fetch profile' error if it was a 401.
          if (error.response?.status !== 401) { // Only set this generic error if it wasn't a 401 (already handled)
            set({ error: 'Failed to fetch profile', isLoading: false });
          } else {
            // For 401, the interceptor has already updated the state, including the error message.
            // We just ensure isLoading is false.
            set({ isLoading: false });
          }
        }
      },
      
      // TODO: Implement refreshToken logic

    }),
    {
      name: 'auth-storage', // unique name for localStorage key
      storage: createJSONStorage(() => localStorage), // use localStorage
      partialize: (state) => ({ 
        accessToken: state.accessToken, 
        refreshToken: state.refreshToken, 
        isAuthenticated: state.isAuthenticated, 
        user: state.user 
      }), // Only persist specific fields
    }
  )
);

// Export the configured axios instance if needed elsewhere
export { apiClient };

