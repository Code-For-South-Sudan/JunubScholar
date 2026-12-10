const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');

/** Shared JSON API boundary. Feature code should not call fetch directly. */
export async function apiRequest(path, options = {}) {
  let response;
  try {
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'include',
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    const error = new Error('We could not reach JunubScholar right now. Please try again in a moment.');
    error.code = 'NETWORK_ERROR';
    throw error;
  }

  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.message || 'The request could not be completed. Please try again.');
    error.status = response.status;
    throw error;
  }
  if (response.status !== 204 && body === null) {
    const error = new Error('The server returned an unreadable response. Please try again.');
    error.status = response.status;
    error.code = 'INVALID_API_RESPONSE';
    throw error;
  }
  return body;
}

export const scholarshipService = {
  async list(filters = {}) {
    const query = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value !== '' && value != null),
    );
    const queryString = query.toString();
    const result = await apiRequest(`/scholarships${queryString ? `?${queryString}` : ''}`);
    return Array.isArray(result) ? result : result?.items || result?.data || [];
  },
  get(slug) {
    return apiRequest(`/scholarships/${encodeURIComponent(slug)}`);
  },
};

export const authService = {
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (details) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(details) }),
  requestPasswordReset: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token, password) => apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
  current: () => apiRequest('/auth/me'),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
};

export const studentService = {
  dashboard: () => apiRequest('/students/dashboard'),
  saveScholarship: (scholarshipId) => apiRequest('/students/saved', { method: 'POST', body: JSON.stringify({ scholarshipId }) }),
  trackApplication: (scholarshipId) => apiRequest('/students/applications', { method: 'POST', body: JSON.stringify({ scholarshipId, status: 'Interested' }) }),
  async saved() { return listPayload(await apiRequest('/students/saved')); },
  removeSaved: (id) => apiRequest(`/students/saved/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  async applications() { return listPayload(await apiRequest('/students/applications')); },
  updateApplication: (id, payload) => apiRequest(`/students/applications/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  removeApplication: (id) => apiRequest(`/students/applications/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  async recommendations() { return listPayload(await apiRequest('/students/recommendations')); },
  async profile() { return (await apiRequest('/students/profile'))?.profile || {}; },
  async updateProfile(profile) { return apiRequest('/students/profile', { method: 'PATCH', body: JSON.stringify(profile) }); },
};

const listPayload = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.items)) return result.data.items;
  return [];
};

export const adminService = {
  login: (credentials) => apiRequest('/admin/login', { method: 'POST', body: JSON.stringify(credentials) }),
  dashboard: () => apiRequest('/admin/dashboard'),
  async scholarships(filters = {}) {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    const result = await apiRequest(`/admin/scholarships${query.toString() ? `?${query}` : ''}`);
    return listPayload(result);
  },
  scholarship: (id) => apiRequest(`/admin/scholarships/${encodeURIComponent(id)}`),
  createScholarship: (payload) => apiRequest('/admin/scholarships', { method: 'POST', body: JSON.stringify(payload) }),
  updateScholarship: (id, payload) => apiRequest(`/admin/scholarships/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  publishScholarship: (id) => apiRequest(`/admin/scholarships/${encodeURIComponent(id)}/publish`, { method: 'POST' }),
  unpublishScholarship: (id) => apiRequest(`/admin/scholarships/${encodeURIComponent(id)}/unpublish`, { method: 'POST' }),
  archiveScholarship: (id) => apiRequest(`/admin/scholarships/${encodeURIComponent(id)}/archive`, { method: 'POST' }),
  async verificationQueue() {
    return listPayload(await apiRequest('/admin/verification'));
  },
  reviewSubmission: (id, payload) => apiRequest(`/admin/verification/${encodeURIComponent(id)}/review`, { method: 'POST', body: JSON.stringify(payload) }),
  uploadMedia(file) {
    const form = new FormData();
    form.append('file', file);
    return apiRequest('/admin/media', { method: 'POST', body: form });
  },
};

export function unwrapRecord(result) {
  return result?.data || result?.item || result?.scholarship || result;
}
