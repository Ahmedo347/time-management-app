import { useAuthStore } from "./store/authStore"; // Adjust path if needed

// Define the base URL for your Django backend API
const API_BASE_URL = "http://localhost:8000/api"; // Adjust if your backend runs elsewhere

// Function to get the current access token
const getAccessToken = () => {
  const token = useAuthStore.getState().accessToken;
  // console.log("Retrieved Access Token:", token); // Keep this commented out unless debugging auth
  return token;
};

// Function to make authenticated API requests
const fetchAuthenticated = async (url, options = {}) => {
  const token = getAccessToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.append("Authorization", `Bearer ${token}`);
  }
  if (options.body && (options.method === "POST" || options.method === "PUT" || options.method === "PATCH")) {
      if (!headers.has("Content-Type")) {
          headers.append("Content-Type", "application/json");
      }
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      errorData = { detail: response.statusText };
    }
    console.error("API Error:", response.status, errorData);
    const error = new Error(errorData.detail || `HTTP error ${response.status}`);
    error.status = response.status;
    error.details = errorData;
    throw error;
  }

  if (response.status === 204) { // Handle No Content response, e.g., for DELETE
      return null;
  }

  return response.json();
};

// --- API Functions ---

// Function to save the schedule data from the wizard
const saveSchedule = async (scheduleData) => {
  const payload = { schedule_data: scheduleData };
  return fetchAuthenticated("/schedule/save/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

// Function to fetch tasks
const getTasks = async () => {
  return fetchAuthenticated("/tasks/");
};

// *** ADDED FUNCTION TO CREATE A TASK ***
const createTask = async (taskData) => {
  // Backend expects: title, description, deadline, frequency, repetitions, priority, eisenhower_quadrant
  // We might need to adjust the data structure sent based on the TaskSerializer
  return fetchAuthenticated("/tasks/", { // POST to the task list endpoint
    method: "POST",
    body: JSON.stringify(taskData),
  });
};

// *** ADDED FUNCTION TO DELETE A TASK ***
const deleteTask = async (taskId) => {
    return fetchAuthenticated(`/tasks/${taskId}/`, { // DELETE to the task detail endpoint
        method: "DELETE",
    });
};

// *** ADDED FUNCTION TO UPDATE A TASK ***
const updateTask = async (taskId, taskData) => {
    return fetchAuthenticated(`/tasks/${taskId}/`, { // PUT or PATCH to the task detail endpoint
        method: "PUT", // Or PATCH if you only send partial data
        body: JSON.stringify(taskData),
    });
};

// Function to fetch scheduled tasks for a date range
const getScheduledTasks = async (startDate, endDate) => {
    return fetchAuthenticated(`/scheduled-tasks/?start_date=${startDate}&end_date=${endDate}`);
};

// Export the API functions
const api = {
  saveSchedule,
  getTasks,
  createTask, // <-- Added
  deleteTask, // <-- Added
  updateTask, // <-- Added
  getScheduledTasks,
};

export default api;

