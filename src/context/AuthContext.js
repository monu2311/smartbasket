import React, { createContext, useContext, useState, useEffect } from 'react';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [manuallyAuthenticated, setManuallyAuthenticated] = useState(false);
  const [lastAuthCheck, setLastAuthCheck] = useState(0);

  const checkAuthStatus = async (skipDelay = false) => {
    try {
      // If manually authenticated (e.g., email/password), don't override with Google check
      if (manuallyAuthenticated) {
        console.log('🔐 Manual authentication active, skipping Google check');
        setIsLoading(false);
        return;
      }

      // Prevent too frequent auth checks (minimum 30 seconds between checks)
      const now = Date.now();
      if (now - lastAuthCheck < 30000 && !skipDelay) {
        console.log('🔐 Auth check skipped - too soon since last check');
        setIsLoading(false);
        return;
      }
      setLastAuthCheck(now);

      // Add delay for Google Sign-In to establish session unless skipped
      if (!skipDelay) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const userInfo = await GoogleSignin.signInSilently();
      console.log('🔍 Auth check - silent sign-in response:', userInfo);

      // Check if we have valid user data (supporting different response structures)
      let hasValidUser = false;

      if (userInfo && userInfo.type === 'success' && userInfo.data && userInfo.data.user && userInfo.data.user.email) {
        hasValidUser = true;
      } else if (userInfo && userInfo.user && userInfo.user.email) {
        hasValidUser = true;
      } else if (userInfo && userInfo.email) {
        hasValidUser = true;
      }

      setIsAuthenticated(hasValidUser);
      console.log('🔐 Authentication status updated:', hasValidUser);
    } catch (error) {
      console.log('🔐 Authentication check failed:', error.message);
      // Only set to false if not manually authenticated AND if this is the initial load
      // Don't logout user during normal app usage due to silent auth failures
      if (!manuallyAuthenticated && isLoading) {
        console.log('🔐 Initial auth check failed, setting to not authenticated');
        setIsAuthenticated(false);
      } else {
        console.log('🔐 Silent auth check failed during app usage - maintaining current auth state');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await GoogleSignin.signOut();
      setIsAuthenticated(false);
      setManuallyAuthenticated(false);
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message };
    }
  };

  const setAuthenticatedState = (authenticated, isManual = true) => {
    console.log('🔐 Manually setting authentication state:', authenticated, 'Manual:', isManual);
    setIsAuthenticated(authenticated);
    if (isManual) {
      setManuallyAuthenticated(authenticated);
    }
  };

  useEffect(() => {
    // Skip delay on initial load
    checkAuthStatus(true);
  }, []);

  const value = {
    isAuthenticated,
    isLoading,
    logout,
    checkAuthStatus,
    setAuthenticatedState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};