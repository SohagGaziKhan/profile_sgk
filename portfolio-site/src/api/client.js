const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5001/api/v1').replace(/\/+$/, '');
const API_ORIGIN = new URL(API_BASE_URL).origin;
let csrfToken = '';
let refreshRequest;

export function setCsrfToken(token) {
  csrfToken = typeof token === 'string' ? token : '';
}

export function announceContentUpdated() {
  window.dispatchEvent(new Event('portfolio:content-updated'));
}

async function parseResponse(response) {
  try {
    return await response.json();
  } catch {
    throw new Error(`The API returned an invalid response (${response.status}).`);
  }
}

async function refreshSession() {
  if (!csrfToken) return false;
  if (!refreshRequest) {
    refreshRequest = (async () => {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json', 'X-CSRF-Token': csrfToken },
      });
      const result = await parseResponse(response);
      if (response.status === 401 || response.status === 403) {
        setCsrfToken('');
        return false;
      }
      if (!response.ok || result.success !== true) throw new Error(result.message || `Session refresh failed (${response.status}).`);
      setCsrfToken(result.data?.csrfToken);
      return true;
    })().finally(() => {
      refreshRequest = null;
    });
  }
  return refreshRequest;
}

export function resolveAssetUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value, `${API_ORIGIN}/`);
    // Older local uploads may have been saved with the previous API port.
    // Keep those database references usable after the local server moves to
    // the configured API origin.
    if (url.hostname === '127.0.0.1' && url.port === '5001' && API_ORIGIN.includes('127.0.0.1:5010')) {
      url.port = '5010';
    }
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export async function requestApi(path, { signal, ...options } = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const url = `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;
  const send = () => fetch(url, {
    ...options,
    method,
    credentials: 'include',
    signal,
    headers: {
      Accept: 'application/json',
      ...(csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method) ? { 'X-CSRF-Token': csrfToken } : {}),
      ...options.headers,
    },
  });

  let response = await send();
  if (response.status === 401 && csrfToken && !path.startsWith('auth/')) {
    if (await refreshSession()) response = await send();
    else window.dispatchEvent(new Event('portfolio:auth-expired'));
  }
  const result = await parseResponse(response);

  if (!response.ok || result.success !== true) {
    throw new Error(result.message || `Request failed (${response.status}).`);
  }
  return result;
}

export async function getApiData(path, options) {
  const result = await requestApi(path, options);
  return { data: result.data, meta: result.meta };
}
