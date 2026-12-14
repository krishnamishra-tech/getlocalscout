const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    Prefer: 'resolution=merge-duplicates,return=representation'
  };
}

export async function fetchLeadsFromSupabase() {
  if (!isSupabaseConfigured) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=*&order=created_at.desc`, {
    headers: getHeaders()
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
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
}

export async function updateLeadStageInSupabase(id, stage) {
  if (!isSupabaseConfigured) return;
  await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ stage })
  });
}
