import React, { useEffect, useState } from 'react';
import { View, Text, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { GoogleSignin, GoogleSigninButton, statusCodes } from '@react-native-google-signin/google-signin';
import { isGooglePlayServicesAvailable } from '../services/googleSignInService';

const GoogleAuth = ({ onSignInSuccess }) => {
  const [user, setUser] = useState(null);
  const [isSigninInProgress, setIsSigninInProgress] = useState(false);

  useEffect(() => {
    checkIfSignedIn();
  }, []);

  const checkIfSignedIn = async () => {
    try {
      const userInfo = await GoogleSignin.signInSilently();
      console.log('🔍 Silent sign-in response:', userInfo);

      // Handle different possible response structures
      let user = null;

      if (userInfo && userInfo.type === 'success' && userInfo.data && userInfo.data.user) {
        // New structure: {type: 'success', data: {user: {...}}}
        user = userInfo.data.user;
      } else if (userInfo && userInfo.user) {
        user = userInfo.user;
      } else if (userInfo && userInfo.id) {
        user = userInfo;
      } else if (userInfo && userInfo.data) {
        user = userInfo.data;
      }

      if (user && user.email) {
        setUser({
          id: user.id || user.sub || Date.now().toString(),
          name: user.name || user.displayName || user.givenName || '',
          email: user.email,
          photo: user.photo || user.picture || undefined,
        });
      } else {
        console.log('⚠️ Could not extract user data from silent sign-in response:', userInfo);
      }
    } catch (error) {
      console.log('User not signed in:', error.message);
    }
  };

  const signIn = async () => {
    try {
      setIsSigninInProgress(true);

      // Check if Play Services are available
      const playServicesAvailable = await isGooglePlayServicesAvailable();
      if (!playServicesAvailable) {
        Alert.alert('Error', 'Google Play Services not available or outdated');
        return;
      }

      const userInfo = await GoogleSignin.signIn();
      console.log('🔍 Sign-in response:', userInfo);

      // Handle different possible response structures
      let user = null;

      if (userInfo && userInfo.type === 'success' && userInfo.data && userInfo.data.user) {
        // New structure: {type: 'success', data: {user: {...}}}
        user = userInfo.data.user;
      } else if (userInfo && userInfo.user) {
        // Standard structure: userInfo.user
        user = userInfo.user;
      } else if (userInfo && userInfo.id) {
        // Alternative structure: userInfo directly contains user data
        user = userInfo;
      } else if (userInfo && userInfo.data) {
        // Another possible structure: userInfo.data
        user = userInfo.data;
      }

      if (user && user.email) {
        setUser({
          id: user.id || user.sub || Date.now().toString(), // Fallback ID
          name: user.name || user.displayName || user.givenName || '',
          email: user.email,
          photo: user.photo || user.picture || undefined,
        });

        Alert.alert('Success', `Welcome ${user.name || user.displayName || 'User'}!`);
        onSignInSuccess?.();
      } else {
        console.error('⚠️ Could not extract user data from response:', userInfo);
        Alert.alert('Error', 'Could not get user information from Google Sign-In. Please try again.');
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);

      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelled', 'Sign in was cancelled');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert('In Progress', 'Sign in is already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Google Play Services not available or outdated');
      } else if (error.code === '10') {
        Alert.alert('Configuration Error', 'Google Sign-In configuration error. Please check your setup.');
      } else if (error.message && error.message.includes('DEVELOPER_ERROR')) {
        Alert.alert('Developer Error', 'Google Sign-In configuration issue. Please check SHA-1 fingerprint and client ID.');
      } else {
        Alert.alert('Error', `Sign in failed: ${error.message || 'Unknown error'}`);
        console.error('Full error details:', error);
      }
    } finally {
      setIsSigninInProgress(false);
    }
  };

  const signOut = async () => {
    try {
      await GoogleSignin.signOut();
      setUser(null);
      Alert.alert('Success', 'Signed out successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      {user ? (
        <View style={styles.userInfo}>
          <Text style={styles.welcomeText}>Welcome, {user.name}!</Text>
          <Text style={styles.emailText}>{user.email}</Text>
          <TouchableOpacity style={styles.signOutButton} onPress={signOut}>
            <Text style={styles.signOutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.signInContainer}>
          <TouchableOpacity
            style={[
              styles.customGoogleButton,
              isSigninInProgress && styles.buttonDisabled
            ]}
            onPress={signIn}
            disabled={isSigninInProgress}
          >
            <View style={styles.googleButtonContent}>
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleButtonText}>
                {isSigninInProgress ? 'Signing in...' : 'Sign in with Google'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    alignItems: 'center',
    padding: 20,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  emailText: {
    fontSize: 14,
    marginBottom: 15,
    color: '#666',
  },
  signInContainer: {
    alignItems: 'center',
    width: '100%',
  },
  customGoogleButton: {
    width: '100%',
    height: 50,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dadce0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  googleButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  googleIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4285f4',
    marginRight: 12,
    width: 20,
    textAlign: 'center',
  },
  googleButtonText: {
    fontSize: 16,
    color: '#3c4043',
    fontWeight: '500',
  },
  signOutButton: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  signOutButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default GoogleAuth;