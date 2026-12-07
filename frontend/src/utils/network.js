function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url);
}

export function getApiBaseUrl() {
  const envUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && !isLocalhostUrl(envUrl)) {
    return envUrl;
  }

  if (typeof window !== 'undefined') {
    const { protocol, hostname } = window.location;
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      if (hostname.endsWith('.ionode.cloud')) {
        const apiHost = hostname.includes('.api.')
          ? hostname
          : hostname.replace(/^([^.]+)\./, '$1.api.');
        return `${protocol}//${apiHost}/api`;
      }
      return `${protocol}//${hostname}:5000/api`;
    }
  }

  return envUrl || 'http://localhost:5000/api';
}

export function getSocketUrl() {
  const envSocket = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/+$/, '');
  if (envSocket && !isLocalhostUrl(envSocket)) {
    return envSocket;
  }

  const apiBase = getApiBaseUrl();
  if (!isLocalhostUrl(apiBase)) {
    return apiBase.replace(/\/api\/?$/, '');
  }

  return envSocket || 'http://localhost:5000';
}
