const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function getHeaders(accessToken = null) {
  return {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
    Prefer: 'resolution=merge-duplicates,return=representation'
  };
}

// ---------- AUTH (SIGN UP / LOGIN / LOGOUT) ----------

export async function signUpWithSupabase({ email, password, fullName }) {
  if (!isSupabaseConfigured) {
    // Local fallback when Supabase env vars are not set yet
    const mockUser = { email, fullName: fullName || email.split('@')[0], id: `local-${Date.now()}` };
    localStorage.setItem('localscout_user', JSON.stringify(mockUser));
    return { user: mockUser, access_token: null };
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      email,
      password,
      data: { full_name: fullName }
    })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || data.message || 'Sign up failed');
  }

  const user = {
    id: data.user?.id || data.id,
    email: data.user?.email || email,
    fullName: data.user?.user_metadata?.full_name || fullName || email.split('@')[0]
  };

  if (data.access_token) {
    localStorage.setItem('localscout_token', data.access_token);
  }
  localStorage.setItem('localscout_user', JSON.stringify(user));
  return { user, access_token: data.access_token || null };
}

export async function signInWithSupabase({ email, password }) {
  if (!isSupabaseConfigured) {
    const saved = localStorage.getItem('localscout_user');
    const mockUser = saved ? JSON.parse(saved) : { email, fullName: email.split('@')[0], id: `local-${Date.now()}` };
    localStorage.setItem('localscout_user', JSON.stringify(mockUser));
    return { user: mockUser, access_token: null };
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || data.message || 'Invalid email or password');
  }

  const user = {
    id: data.user?.id,
    email: data.user?.email || email,
    fullName: data.user?.user_metadata?.full_name || email.split('@')[0]
  };

  localStorage.setItem('localscout_token', data.access_token);
  localStorage.setItem('localscout_user', JSON.stringify(user));
  return { user, access_token: data.access_token };
}

export function getSavedUser() {
  try {
    const raw = localStorage.getItem('localscout_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function signOutSupabase() {
  localStorage.removeItem('localscout_token');
  localStorage.removeItem('localscout_user');
}

// ---------- LEADS DATABASE ----------

export async function fetchLeadsFromSupabase() {
  if (!isSupabaseConfigured) return null;
  const token = localStorage.getItem('localscout_token');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=*&order=created_at.desc`, {
    headers: getHeaders(token)
  });
  if (!res.ok) throw new Error('Failed to load leads from Supabase');
  const rows = await res.json();
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    city: r.city,
    niche: r.niche,
    area: r.area,
    rating: Number(r.rating),
    reviews: Number(r.reviews),
    phone: r.phone,
    websiteStatus: r.website_status,
    stage: r.stage,
    score: Number(r.score),
    reason: r.reason,
    coords: { x: r.coord_x || 45, y: r.coord_y || 45 }
  }));
}

export async function upsertLeadsToSupabase(leadsList) {
  if (!isSupabaseConfigured || !leadsList.length) return;
  const token = localStorage.getItem('localscout_token');
  const payload = leadsList.map((l) => ({
    id: l.id,
    name: l.name,
    slug: l.slug,
    city: l.city,
    niche: l.niche,
    area: l.area,
    rating: l.rating,
    reviews: l.reviews,
    phone: l.phone,
    website_status: l.websiteStatus,
    stage: l.stage || 'New',
    score: l.score,
    reason: l.reason,
    coord_x: l.coords?.x || 45,
    coord_y: l.coords?.y || 45
  }));

  await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(payload)
  });
}

export async function updateLeadStageInSupabase(id, stage) {
  if (!isSupabaseConfigured) return;
  const token = localStorage.getItem('localscout_token');
  await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: getHeaders(token),
    body: JSON.stringify({ stage })
  });
}
