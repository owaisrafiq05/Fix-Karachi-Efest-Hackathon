import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { jwtDecode } from "jwt-decode";

// Define the shape of the user object
interface User {
  _id: string;
  name: string;
  email: string;
  greencoins: number;
  walletBalance: number;
  role: string; // User role - 'user', 'collection_center', 'pickup_truck'
  avatar?: string; // Optional avatar URL
  phone?: string;  // Optional phone number
  bio?: string;    // Optional user bio
  location?: string; // Optional user location
  country?: string; // Optional country
  city?: string; // Optional city
  postalCode?: string; // Optional postal code
  taxId?: string; // Optional tax ID
  facebook?: string; // Optional Facebook URL
  twitter?: string; // Optional Twitter URL
  linkedin?: string; // Optional LinkedIn URL
  instagram?: string; // Optional Instagram URL
}

// Define the shape of the auth context
interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role?: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

// Create the auth context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API URL from environment variable or default
const API_URL = 'http://localhost:3000/api';

// Define the props for the AuthProvider component
interface AuthProviderProps {
  children: ReactNode;
}

// Create the AuthProvider component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Check if user is logged in on initial load
  useEffect(() => {
    const checkLoggedIn = async () => {
      try {
        const token = Cookies.get('token');
        
        if (!token) {
          setLoading(false);
          return;
        }

        // Get user data from token
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        if (userData && Object.keys(userData).length) {
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          // If no user data in localStorage, fetch it from API
          const config = {
            headers: { Authorization: `Bearer ${token}` }
          };
          
          const response = await axios.get(`${API_URL}/auth/me`, config);
          
          if (response.data.status) {
            setUser(response.data.data);
            localStorage.setItem('userData', JSON.stringify(response.data.data));
            setIsAuthenticated(true);
          }
        }
      } catch (err) {
        console.error('Auth check error:', err);
        Cookies.remove('token');
        localStorage.removeItem('userData');
      } finally {
        setLoading(false);
      }
    };

    checkLoggedIn();
  }, []);

  // Login function
  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      
      if (response.data.status) {
        Cookies.set('token', response.data.token, { expires: 7 });
        localStorage.setItem('userData', JSON.stringify(response.data.data));
        setUser(response.data.data);
        setIsAuthenticated(true);
        return true;
      } else {
        setError(response.data.message || 'Login failed');
        return false;
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Signup function
  const signup = async (name: string, email: string, password: string, role: string = 'user'): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`${API_URL}/auth/signup`, { name, email, password, role });
      
      if (response.data.status) {
        Cookies.set('token', response.data.token, { expires: 7 });
        localStorage.setItem('userData', JSON.stringify(response.data.data));
        setUser(response.data.data);
        setIsAuthenticated(true);
        return true;
      } else {
        setError(response.data.message || 'Registration failed');
        return false;
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    Cookies.remove('token');
    localStorage.removeItem('userData');
    setUser(null);
    setIsAuthenticated(false);
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  const value = {
    isAuthenticated,
    user,
    setUser,
    loading,
    error,
    login,
    signup,
    logout,
    clearError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use the auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

export default AuthContext; 