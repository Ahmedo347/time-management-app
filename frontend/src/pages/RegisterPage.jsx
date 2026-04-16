// Placeholder for RegisterPage
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== password2) {
      toast({ variant: "destructive", title: "Registration Failed", description: "Passwords do not match." });
      return;
    }
    try {
      await register({ 
        username, 
        email, 
        password, 
        password2, 
        first_name: firstName, 
        last_name: lastName 
      });
      toast({ title: "Registration Successful", description: "You can now log in." });
      navigate('/login'); // Redirect to login page after successful registration
    } catch (err) {
      // Extract specific error messages if available
      let errorMessage = "Registration failed. Please try again.";
      if (error && typeof error === 'object') {
        errorMessage = Object.entries(error)
          .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join('\n');
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      toast({ variant: "destructive", title: "Registration Failed", description: errorMessage });
      console.error("Registration error:", err);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Register</CardTitle>
          <CardDescription>Create your account by filling out the form below.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="first-name">First name</Label>
              <Input 
                id="first-name" 
                placeholder="Max" 
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={isLoading} 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="last-name">Last name</Label>
              <Input 
                id="last-name" 
                placeholder="Robinson" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={isLoading} 
              />
            </div>
            <div className="grid gap-2 col-span-2">
              <Label htmlFor="username">Username</Label>
              <Input 
                id="username" 
                placeholder="YourUsername" 
                required 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2 col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2 col-span-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2 col-span-2">
              <Label htmlFor="password2">Confirm Password</Label>
              <Input 
                id="password2" 
                type="password" 
                required 
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-red-500 text-sm col-span-2">{typeof error === 'string' ? error : JSON.stringify(error)}</p>}
            <Button type="submit" className="w-full col-span-2" disabled={isLoading}>
              {isLoading ? 'Registering...' : 'Create account'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-center text-sm">
          Already have an account? <Link to="/login" className="underline">Sign in</Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default RegisterPage;

