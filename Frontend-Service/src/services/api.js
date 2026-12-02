const AUTH_SERVICE_URL = 'http://localhost:8084';
const DRIVE_SERVICE_URL = 'http://localhost:8081';
const GATEWAY_URL = 'http://localhost:8080';

function getUserId() {
  try {
    const userStr = localStorage.getItem('gdrive_user');
    if (userStr) {
      const u = JSON.parse(userStr);
      return u.id || null;
    }
  } catch (_) {}
  return null;
}

async function request(endpoint, options = {}, isAuth = false, isPublic = false) {
  const userId = getUserId();
  let fullEndpoint = endpoint;
  if (userId && !isAuth && !isPublic && !endpoint.includes('userId=')) {
    fullEndpoint += (endpoint.includes('?') ? '&' : '?') + `userId=${userId}`;
  }

  const primaryBase = GATEWAY_URL;
  const secondaryBase = isAuth ? AUTH_SERVICE_URL : DRIVE_SERVICE_URL;

  const tryFetch = async (baseUrl) => {
    const url = `${baseUrl}${fullEndpoint}`;
    const response = await fetch(url, options);
    if (!response.ok) {
      const errorText = await response.text();
      let errorJson;
      try { errorJson = JSON.parse(errorText); } catch (_) {}
      
      let errMsg = errorJson?.detail || errorJson?.message;
      if (!errMsg && response.status === 409) {
        errMsg = 'User email already registered. Please sign in instead.';
      } else if (!errMsg && response.status === 401) {
        errMsg = 'Invalid email or password.';
      } else if (!errMsg && errorJson?.error) {
        errMsg = `${errorJson.error} (${response.status})`;
      }
      
      throw new Error(errMsg || errorText || `HTTP Error ${response.status}`);
    }
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    return response;
  };

  try {
    return await tryFetch(primaryBase);
  } catch (primaryErr) {
    if (primaryErr.message && !primaryErr.message.includes('fetch') && !primaryErr.message.includes('Network') && !primaryErr.message.includes('Failed')) {
      throw primaryErr;
    }

    try {
      return await tryFetch(secondaryBase);
    } catch (secondaryErr) {
      if (secondaryErr.message && !secondaryErr.message.includes('fetch') && !secondaryErr.message.includes('Network') && !secondaryErr.message.includes('Failed')) {
        throw secondaryErr;
      }
      throw new Error('Backend microservices unreachable. Please start microservices using run-all-services.cmd');
    }
  }
}

export const api = {
  // Auth API
  login: (email, password) => request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }, true),

  register: (name, email, password) => request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  }, true),

  getMe: (userId) => request(`/auth/me?id=${userId}`, {}, true),

  // Sharing API
  enableSharing: (id) => request(`/api/items/${id}/share`, { method: 'PUT' }),
  disableSharing: (id) => request(`/api/items/${id}/unshare`, { method: 'PUT' }),
  getPublicItem: (shareToken) => request(`/api/public/items/${shareToken}`, {}, false, true),
  getPublicPreviewUrl: (shareToken) => `${GATEWAY_URL}/api/public/items/${shareToken}/preview`,
  getPublicDownloadUrl: (shareToken) => `${GATEWAY_URL}/api/public/items/${shareToken}/download`,

  // Drive & Items API
  getItems: (parentId) => request(`/api/items${parentId ? `?parentId=${parentId}` : ''}`),
  
  createFolder: (name, parentId) => request('/api/folders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parentId: parentId || null }),
  }),

  uploadFile: (file, parentId, onProgress) => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('file', file);
      
      const userId = getUserId();
      let queryStr = parentId ? `?parentId=${parentId}` : '';
      if (userId) {
        queryStr += (queryStr ? '&' : '?') + `userId=${userId}`;
      }

      let url = `${GATEWAY_URL}/api/files${queryStr}`;
      xhr.open('POST', url);

      if (xhr.upload && onProgress) {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            onProgress(percent);
          }
        };
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch (_) {
            resolve(xhr.responseText);
          }
        } else {
          let errText = xhr.responseText;
          try {
            const parsed = JSON.parse(errText);
            errText = parsed.message || parsed.detail || errText;
          } catch (_) {}
          reject(new Error(errText || `Upload failed with status ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during upload'));
      xhr.send(formData);
    });
  },

  toggleStar: (id) => request(`/api/items/${id}/star`, { method: 'PUT' }),
  rename: (id, name) => request(`/api/items/${id}/rename`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  }),
  move: (id, newParentId) => request(`/api/items/${id}/move`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newParentId }),
  }),
  moveToTrash: (id) => request(`/api/items/${id}/trash`, { method: 'DELETE' }),
  restoreFromTrash: (id) => request(`/api/items/${id}/restore`, { method: 'PUT' }),
  permanentDelete: (id) => request(`/api/items/${id}/permanent`, { method: 'DELETE' }),
  getStarred: () => request('/api/items/starred'),
  getTrash: () => request('/api/items/trash'),
  search: (query, category) => request(`/api/items/search?query=${encodeURIComponent(query || '')}&category=${encodeURIComponent(category || 'all')}`),
  getBreadcrumbs: (id) => request(`/api/items/breadcrumbs${id ? `?id=${id}` : ''}`),
  getStorageStats: () => request('/api/storage/stats'),

  // URLs
  getDownloadUrl: (id) => {
    const userId = getUserId();
    return `${GATEWAY_URL}/api/items/${id}/download${userId ? `?userId=${userId}` : ''}`;
  },
  getPreviewUrl: (id) => {
    const userId = getUserId();
    return `${GATEWAY_URL}/api/items/${id}/preview${userId ? `?userId=${userId}` : ''}`;
  },
};
