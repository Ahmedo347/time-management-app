import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from "@/components/ui/toaster" // Assuming shadcn/ui toaster
import { ThemeProvider } from "./components/theme-provider"; // Assuming theme provider setup

// Import Pages/Components (Create these files later)
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ScheduleWizardPage from './pages/ScheduleWizardPage';
import LessonsPage from './pages/LessonsPage';
import PomodoroPage from './pages/PomodoroPage'; // Added PomodoroPage import
import NotFoundPage from './pages/NotFoundPage'; // Create a 404 page
import Layout from './components/Layout'; // Create a layout component with header/nav

// Import state management hook (Create this later)
import { useAuthStore } from './store/authStore';

function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Layout>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route 
            path="/create-schedule" 
            element={
              <ProtectedRoute>
                <ScheduleWizardPage />
              </ProtectedRoute>
            }
          />
          <Route 
            path="/pomodoro" 
            element={
              <ProtectedRoute>
                <PomodoroPage />
              </ProtectedRoute>
            }
          />
           <Route 
            path="/lessons" 
            element={
              <ProtectedRoute>
                <LessonsPage />
              </ProtectedRoute>
            }
          />

          {/* Redirect root to dashboard if logged in, else to login */}
          <Route 
            path="/" 
            element={
              useAuthStore.getState().isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            }
          />

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
      <Toaster />
    </ThemeProvider>
  )
}

export default App

