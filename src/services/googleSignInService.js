import { GoogleSignin } from '@react-native-google-signin/google-signin';

export const initializeGoogleSignIn = () => {
  try {
    GoogleSignin.configure({
      webClientId: '230240497694-tgjg2u5o22gs1lfh5slj30regaphlkhh.apps.googleusercontent.com',
      offlineAccess: true,
      hostedDomain: '',
      forceCodeForRefreshToken: true,
      accountName: '',
      iosClientId: '',
      googleServicePlistPath: '',
      openIdConnect: false,
      requestIdToken: true,
      profileImageSize: 120,
    });
    console.log('✅ Google Sign-In configured successfully');
  } catch (error) {
    console.error('❌ Failed to configure Google Sign-In:', error);
  }
};

export const isGooglePlayServicesAvailable = async () => {
  try {
    await GoogleSignin.hasPlayServices();
    return true;
  } catch (error) {
    console.error('Google Play Services not available:', error);
    return false;
  }
};