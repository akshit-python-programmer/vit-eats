import { Auth, GoogleAuthProvider, reauthenticateWithCredential, signInWithCredential, User } from 'firebase/auth';
import { Platform } from 'react-native';
import { isVitEmail } from './vitEmail';

async function credential() {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (!webClientId || (Platform.OS === 'ios' && !iosClientId)) {
    throw new Error('Google sign-in is not configured for this build. Use your VIT email and password.');
  }

  // Load only on demand so password auth still works in Expo Go.
  const { GoogleSignin } = await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ webClientId, iosClientId });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const result = await GoogleSignin.signIn();
  if (result.type === 'cancelled') return null;
  if (!isVitEmail(result.data.user.email)) throw new Error('Choose your VIT Google account.');
  if (!result.data.idToken) throw new Error('Google did not return an ID token. Please try again.');
  return GoogleAuthProvider.credential(result.data.idToken);
}

export async function googleSignIn(auth: Auth) {
  const token = await credential();
  return token ? signInWithCredential(auth, token) : null;
}

export async function googleReauthenticate(user: User) {
  const token = await credential();
  if (!token) throw new Error('Google confirmation cancelled.');
  return reauthenticateWithCredential(user, token);
}
