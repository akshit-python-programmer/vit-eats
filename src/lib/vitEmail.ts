export function normaliseEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isVitEmail(email: string): boolean {
  return /^[^@\s]+@vitstudent\.ac\.in$/.test(normaliseEmail(email));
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
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/requires-recent-login':
      return 'For security, please sign in with Google again.';
    default:
      return (e as Error)?.message || 'Something went wrong. Please try again.';
  }
}
