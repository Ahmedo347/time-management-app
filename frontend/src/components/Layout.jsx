// src/components/Layout.jsx
import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ThemeSwitcher } from './ThemeSwitcher';
import { Button } from "@/components/ui/button";
import { LogOut } from 'lucide-react'; // Icons

function Layout({ children }) {
  const { isAuthenticated, user, logout, fetchUserProfile } = useAuthStore((state) => state);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && !user) {
      fetchUserProfile();
    }
  }, [isAuthenticated, user, fetchUserProfile]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (location.pathname === '/login' || location.pathname === '/register') {
    return <main className="bg-background text-foreground min-h-screen">{children}</main>;
  }

  // Define navigation links
  const navLinks = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/create-schedule", label: "Create Schedule" },
    { to: "/pomodoro", label: "Pomodoro Timer" },
    { to: "/lessons", label: "Lessons" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card shadow-sm">
        <div className="container flex h-16 items-center px-4 sm:px-6 lg:px-8">
          <Link to="/" className="mr-6 flex items-center space-x-2">
            {/* Consider adding a logo here if available */}
            <span className="font-bold text-lg text-primary">TimeManager</span>
          </Link>
          <nav className="flex items-center space-x-4 lg:space-x-6 text-sm font-medium flex-1">
            {navLinks.map(link => (
              <Link 
                key={link.to} 
                to={link.to} 
                className={`transition-colors hover:text-primary ${location.pathname.startsWith(link.to) || (link.to === "/dashboard" && location.pathname === "/") ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center space-x-3 sm:space-x-4">
            {user && <span className="text-sm text-muted-foreground hidden sm:inline">Hi, {user.username}</span>}
            <ThemeSwitcher />
            <Button variant="outline" size="sm" onClick={handleLogout} className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
              <LogOut className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1 container py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="py-4 border-t border-border bg-card">
          <div className="container flex flex-col items-center justify-center gap-2 md:h-12 md:flex-row">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} TimeManager. All rights reserved.
            </p>
          </div>
      </footer>
    </div>
  );
}

export default Layout;

