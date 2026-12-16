/** Email domains that may sign in. Students, then staff/faculty. */
export const ALLOWED_DOMAINS = ['vitstudent.ac.in', 'vit.ac.in'];

export function normaliseEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isVitEmail(email: string): boolean {
  const e = normaliseEmail(email);
  const at = e.lastIndexOf('@');
  if (at < 1) return false;
  return ALLOWED_DOMAINS.includes(e.slice(at + 1));
}

export function isStudentEmail(email: string) {
  return normaliseEmail(email).endsWith('@vitstudent.ac.in');
}

/**
 * VIT student emails usually look like `firstname.lastname2023@vitstudent.ac.in`.
 * Guess a display name and batch year from that, for pre-filling the profile.
 */
export function guessFromEmail(email: string): { name: string; batch?: string } {
  const local = normaliseEmail(email).split('@')[0];
  const year = local.match(/(20\d{2})$/)?.[1];
  const name = local
    .replace(/\d+$/, '')
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(' ');
  return { name, batch: year };
}

export function friendlyAuthError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-blocked':
      return 'Allow pop-ups for this site and try Google sign-in again.';
    case 'auth/unauthorized-domain':
      return 'This website is not authorized for Firebase sign-in.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is disabled in Firebase.';
    case 'auth/user-mismatch':
      return 'Choose the same Google account you used to sign in.';
    case 'auth/invalid-email':
      return 'That doesn’t look like a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/requires-recent-login':
      return 'For security, please enter your password again.';
    default:
      return (e as Error)?.message || 'Something went wrong. Please try again.';
  }
}
