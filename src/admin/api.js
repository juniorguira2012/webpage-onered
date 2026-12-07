let csrfToken = '';

async function parseJsonResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('La API devolvió una respuesta inesperada. Reinicia el servidor de administración para cargar las rutas actuales.');
  }
  return response.json();
}

async function request(path, options = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };
  if (csrfToken && options.method && options.method !== 'GET') {
    headers['X-CSRF-Token'] = csrfToken;
  }
  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
    credentials: 'same-origin',
  });
  if (response.status === 204) return null;
  const body = await parseJsonResponse(response);
  if (!response.ok) {
    const error = new Error(body.message || 'No se pudo completar la solicitud.');
    error.status = response.status;
    throw error;
  }
  return body;
}

export async function login(username, password, rememberMe) {
  const result = await request('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password, rememberMe }),
  });
  csrfToken = result.csrfToken;
  return result.user;
}

export async function getSession() {
  const result = await request('/admin/session');
  csrfToken = result.csrfToken;
  return result.user;
}

export async function logout() {
  try {
    await request('/admin/logout', { method: 'POST' });
  } finally {
    csrfToken = '';
  }
}

export function getContent(type) {
  return request(`/admin/content/${type}`);
}

export function saveContent(type, item) {
  const method = item.id ? 'PUT' : 'POST';
  const path = item.id ? `/admin/content/${type}/${item.id}` : `/admin/content/${type}`;
  return request(path, { method, body: JSON.stringify(item) });
}

export function deleteContent(type, id) {
  return request(`/admin/content/${type}/${id}`, { method: 'DELETE' });
}

export function getUsers() {
  return request('/admin/users');
}

export function saveUser(user) {
  return request(user.id ? `/admin/users/${user.id}` : '/admin/users', {
    method: user.id ? 'PUT' : 'POST',
    body: JSON.stringify(user),
  });
}

export function deleteUser(id) {
  return request(`/admin/users/${id}`, { method: 'DELETE' });
}

export function updateAccount(account) {
  return request('/admin/account', { method: 'PUT', body: JSON.stringify(account) });
}

export function getSiteSettings() {
  return request('/admin/site-settings');
}

export function saveSiteSettings(settings, logoFile) {
  const formData = new FormData();
  Object.entries(settings).forEach(([key, value]) => formData.append(key, value));
  if (logoFile) formData.append('logo', logoFile);
  return request('/admin/site-settings', { method: 'PUT', body: formData });
}

export function getBannerImages() {
  return request('/admin/banner-images');
}

export function addBannerImageUrl(url) {
  return request('/admin/banner-images/url', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

export function deleteBannerImage(id) {
  return request(`/admin/banner-images/${id}`, { method: 'DELETE' });
}

export async function uploadBannerImages(files) {
  const formData = new FormData();
  files.forEach(file => formData.append('images', file));
  const response = await fetch('/api/admin/banner-images', {
    method: 'POST',
    credentials: 'same-origin',
    headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : {},
    body: formData,
  });
  const body = await parseJsonResponse(response);
  if (!response.ok) throw new Error(body.message || 'No se pudo guardar la imagen.');
  return body;
}
