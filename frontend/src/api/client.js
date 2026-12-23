const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getToken() {
  return localStorage.getItem('nava_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('nava_token', token);
  else localStorage.removeItem('nava_token');
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') {
      qs.set(k, String(v));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'خطا در ارتباط با سرور');
  }
  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),

  // Public
  getCms: () => request('/cms'),
  getTemplates: (query = {}) => request(`/templates${buildQuery(query)}`),
  getPublicSamples: () => request('/public/samples'),
  getPublicInvitation: (slug) => request(`/public/invitations/${slug}`),
  submitPublicRsvp: (slug, payload) =>
    request(`/public/invitations/${slug}/rsvp`, { method: 'POST', body: JSON.stringify(payload) }),

  // User Dashboard & Builder
  getInvitations: (query = {}) => request(`/invitations${buildQuery(query)}`),
  createInvitation: (payload) =>
    request('/invitations', { method: 'POST', body: JSON.stringify(payload) }),
  updateInvitation: (id, payload) =>
    request(`/invitations/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteInvitation: (id) =>
    request(`/invitations/${id}`, { method: 'DELETE' }),

  // Admin Console
  adminOverview: (query = {}) => request(`/admin/overview${buildQuery(query)}`),
  adminCreateLicense: (payload) =>
    request('/admin/licenses', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateLicense: (id, status) =>
    request(`/admin/licenses/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminUpdateCms: (key, valueJson) =>
    request('/admin/cms', { method: 'PUT', body: JSON.stringify({ key, valueJson }) }),
  adminUpdateTemplate: (id, payload) =>
    request(`/admin/templates/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminCreateTransaction: (payload) =>
    request('/admin/transactions', { method: 'POST', body: JSON.stringify(payload) }),
};
