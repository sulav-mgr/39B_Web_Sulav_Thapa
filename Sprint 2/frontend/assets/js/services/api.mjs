export const API = 'http://localhost:5000/api';

/** Send a request to the StudySwap API using the session cookie. */
export async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error('Cannot connect to the StudySwap server. Start the backend at http://localhost:5000.');
  }

  const data = await response.json().catch(() => ({
    success: false,
    message: 'The server returned an unreadable response.',
  }));

  if (!response.ok || data.success === false) {
    const details = Array.isArray(data.errors) ? ` ${data.errors.join(' ')}` : '';
    throw new Error(`${data.message || 'Something went wrong.'}${details}`);
  }

  return data;
}
