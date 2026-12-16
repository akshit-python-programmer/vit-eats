import { Auth, GoogleAuthProvider, reauthenticateWithPopup, signInWithPopup, User } from 'firebase/auth';

function provider() {
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: 'select_account', hd: 'vitstudent.ac.in' });
  return google;
}

export function googleSignIn(auth: Auth) {
  return signInWithPopup(auth, provider());
}

export function googleReauthenticate(user: User) {
  return reauthenticateWithPopup(user, provider());
}
