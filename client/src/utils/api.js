const API_BASE =
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.PROD && typeof window !== 'undefined'
    ? `${window.location.origin}/api`
    : typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.hostname}:5000/api`
      : 'http://localhost:5000/api');

export async function fetchLocations(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') query.append('category', params.category);
  if (params.search) query.append('search', params.search);

  const res = await fetch(`${API_BASE}/locations?${query.toString()}`);
  if (!res.ok) throw new Error(`Failed to load locations: ${res.statusText}`);
  return await res.json();
}

export async function fetchWalkways() {
  const res = await fetch(`${API_BASE}/walkways`);
  if (!res.ok) throw new Error(`Failed to load walkways: ${res.statusText}`);
  return await res.json();
}

export async function fetchRoute(from, to) {
  const query = new URLSearchParams({ from, to });
  const res = await fetch(`${API_BASE}/route?${query.toString()}`);
  if (!res.ok) throw new Error(`Failed to calculate route: ${res.statusText}`);
  return await res.json();
}

export async function toggleWalkway(edgeId, isBlocked, blockedReason = '') {
  const res = await fetch(`${API_BASE}/walkways/${edgeId}/toggle`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isBlocked, blockedReason }),
  });
  if (!res.ok) throw new Error(`Failed to update walkway: ${res.statusText}`);
  return await res.json();
}

export async function createLocation(locationData) {
  const res = await fetch(`${API_BASE}/locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(locationData),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to create location');
  }
  return await res.json();
}

export async function updateLocation(code, locationData) {
  const res = await fetch(`${API_BASE}/locations/${code}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(locationData),
  });
  if (!res.ok) throw new Error(`Failed to update location: ${res.statusText}`);
  return await res.json();
}

export async function deleteLocation(code) {
  const res = await fetch(`${API_BASE}/locations/${code}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Failed to delete location: ${res.statusText}`);
  return await res.json();
}

export async function resetCampusDefaults() {
  const res = await fetch(`${API_BASE}/reset`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(`Failed to reset campus data: ${res.statusText}`);
  return await res.json();
}

export async function fetchSystemStatus() {
  try {
    const res = await fetch(`${API_BASE}/status`);
    if (!res.ok) return { online: false };
    const data = await res.json();
    return { online: true, ...data };
  } catch (err) {
    return { online: false, error: err.message };
  }
}

// Visitor Registration APIs
export async function registerVisitorApi(visitorData) {
  const res = await fetch(`${API_BASE}/visitors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(visitorData),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to register visitor');
  }
  return await res.json();
}

export async function fetchVisitorsApi() {
  const res = await fetch(`${API_BASE}/visitors`);
  if (!res.ok) throw new Error(`Failed to load visitors: ${res.statusText}`);
  return await res.json();
}

export async function deleteVisitorApi(id) {
  const res = await fetch(`${API_BASE}/visitors/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Failed to delete visitor: ${res.statusText}`);
  return await res.json();
}
