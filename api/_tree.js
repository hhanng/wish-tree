// Shared helpers for the link-preview functions (files starting with _ are not routes on Vercel).
// Link previews (iMessage, Messenger, Zalo, Discord...) never run app.js, so the tree owner's
// name has to be in the HTML and the image the server sends back.

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://tcrtkzqqcpzksjzbtiew.supabase.co';
// Publishable key: the same one shipped to browsers in assets/config.js. Row Level Security protects the data.
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'sb_publishable_3r4X8t2uCC0Aw6tFJsEoig_2LsCQ6QR';

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

export function readSlug(url) {
  const slug = (url.searchParams.get('t') || '').trim().toLowerCase();
  return SLUG_RE.test(slug) ? slug : null;
}

export async function findTree(slug) {
  if (!slug) return null;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/trees?slug=eq.${encodeURIComponent(slug)}&select=slug,owner_name&limit=1`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } },
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows[0] || null;
  } catch {
    return null;
  }
}

export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
