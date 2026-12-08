export class AuthSessionExpiredError extends Error {
  constructor() {
    super('Your authentication session has expired.');
    this.name = 'AuthSessionExpiredError';
  }
}

export function isTokenExpired(token, now = Date.now()) {
 try {
    const [, encodedPayload] = token.split('.');
    if (!encodedPayload) return true;

    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const decodedPayload = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
    const jsonPayload = decodeURIComponent(
      decodedPayload
        .split('')
        .map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    return typeof payload.exp !== 'number' || payload.exp * 1000 <= now;
  } catch {
    return true;
  }
}

export function clearAuthSession(notify = true) {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  if (notify) window.dispatchEvent(new Event('qbank:session-expired'));
}

export async function authenticatedFetch(input, init = {}) {
  const token = localStorage.getItem('token');
  if (token && isTokenExpired(token)) {
    clearAuthSession();
    throw new AuthSessionExpiredError();
  }

  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(input, { ...init, headers });
  if (response.status === 401) clearAuthSession();
  return response;
}
