let onUnauthorized = null;
// Lets the app react to a dropped/expired session (e.g. force the login screen).
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.code = data?.error?.code;
    err.data = data;
    // A 401 anywhere except the auth probe means the session is gone.
    if (res.status === 401 && onUnauthorized && !path.endsWith('/auth/me') && !path.endsWith('/auth/login')) {
      onUnauthorized();
    }
    throw err;
  }
  return data;
}

// ---- Auth ----
export async function apiLogin(email, password) {
  const data = await request('/api/v1/auth/login', { method: 'POST', body: { email, password } });
  return data.user;
}

export async function apiLogout() {
  await request('/api/v1/auth/logout', { method: 'POST' });
}

export async function apiGetMe() {
  const data = await request('/api/v1/auth/me');
  return data;
}

// ---- Users (admin) ----
export async function apiListUsers() {
  const data = await request('/api/v1/users');
  return data.items || [];
}

export async function apiCreateUser(payload) {
  const data = await request('/api/v1/users', { method: 'POST', body: payload });
  return data.item;
}

export async function apiUpdateUser(id, payload) {
  const data = await request(`/api/v1/users/${id}`, { method: 'PATCH', body: payload });
  return data.item;
}

export async function apiListListings(filters = {}) {
  const qs = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '' || v === 'All' || v === 'All cities') return;
    if (Array.isArray(v)) {
      if (v.length) qs.set(k, v.join(','));
      return;
    }
    qs.set(k, String(v));
  });
  const q = qs.toString();
  const data = await request(`/api/v1/listings${q ? `?${q}` : ''}`);
  return data.items || [];
}

export async function apiCreateListing(payload) {
  const data = await request('/api/v1/listings', { method: 'POST', body: payload });
  return data.item;
}

export async function apiUpdateListing(id, payload) {
  const data = await request(`/api/v1/listings/${id}`, { method: 'PATCH', body: payload });
  return data.item;
}

export async function apiVerifyListing(id) {
  const data = await request(`/api/v1/listings/${id}/verify`, { method: 'POST' });
  return data.item;
}

export async function apiGetProposalDraft() {
  const data = await request('/api/v1/proposals/draft');
  return data;
}

export async function apiUpdateProposalDraft(payload) {
  const data = await request('/api/v1/proposals/draft', { method: 'PATCH', body: payload });
  return data.draft;
}

export async function apiSendProposal(channel, sentBy = 'Rohit', render = null, title = '') {
  const data = await request('/api/v1/proposals/draft/send', {
    method: 'POST',
    body: { channel, sentBy, ...(render ? { render } : {}), ...(title ? { title } : {}) },
  });
  return data;
}

export async function apiGenerateProposalPdf(render = null, title = '', updateProposalId = null) {
  const data = await request('/api/v1/proposals/draft/pdf', {
    method: 'POST',
    body: {
      ...(render ? { render } : {}),
      ...(title ? { title } : {}),
      ...(updateProposalId ? { updateProposalId } : {}),
    },
  });
  return data;
}

export async function apiListProposals({ page = 1, limit = 15, search = '' } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (search.trim()) params.set('search', search.trim());
  return request(`/api/v1/proposals?${params}`);
}

export async function apiGetProposal(id) {
  const data = await request(`/api/v1/proposals/${id}`);
  return data.item;
}

export async function apiLoadProposalToDraft(id) {
  const data = await request(`/api/v1/proposals/${id}/load-draft`, { method: 'POST' });
  return data;
}

export async function apiListActivity(limit = 20) {
  const data = await request(`/api/v1/activity?limit=${limit}`);
  return data.items || [];
}

export async function apiSmartMatchParse(enquiry) {
  const data = await request('/api/v1/smart-match/parse', {
    method: 'POST',
    body: { enquiry },
  });
  return data;
}

export async function apiSmartMatch(payload) {
  const data = await request('/api/v1/smart-match', {
    method: 'POST',
    body: payload,
  });
  return data;
}

export async function apiUploadImages(files, listingId) {
  const form = new FormData();
  [...files].forEach((file) => form.append('images', file));
  if (listingId) form.append('listingId', String(listingId));

  const res = await fetch('/api/v1/uploads/images', {
    method: 'POST',
    body: form,
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `Upload failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data.items || [];
}

