// Serves index.html for /?t=<slug> with that tree's name in the link-preview tags,
// so a shared link shows "The tree of <owner>" instead of the featured tree.
// vercel.json routes "/" here only when ?t= is present (a "routes" entry, which runs before the
// static index.html would match; a "rewrites" entry does not). Everything else stays static.
import { readSlug, findTree, escapeHtml } from './_tree.js';

export const config = { runtime: 'edge' };

export default async function handler(req) {
  const url = new URL(req.url);
  const page = await fetch(new URL('/index.html', url));
  let html = await page.text();

  const tree = await findTree(readSlug(url));
  if (tree) {
    const name = escapeHtml(tree.owner_name.trim());
    const slug = encodeURIComponent(tree.slug);
    const shareUrl = `${url.origin}/?t=${slug}`;
    const image = `${url.origin}/api/og?t=${slug}`;
    const title = `The tree of ${name} — Wish Tree`;
    const desc = `Hang a wish on ${name}'s Christmas tree. It stays sealed until opening day.`;
    const set = (re, value) => { html = html.replace(re, (_, a, b) => `${a}${value}${b}`); };

    set(/(<title>)[^<]*(<\/title>)/, title);
    set(/(<meta property="og:title" content=")[^"]*(")/, title);
    set(/(<meta property="og:description" content=")[^"]*(")/, desc);
    set(/(<meta name="description" content=")[^"]*(")/, desc);
    set(/(<meta property="og:url" content=")[^"]*(")/, shareUrl);
    set(/(<meta property="og:image" content=")[^"]*(")/, image);
    set(/(<meta name="twitter:image" content=")[^"]*(")/, image);
    set(/(<meta property="og:image:alt" content=")[^"]*(")/, `The tree of ${name}: a hand-painted Christmas tree on a starry night sky`);
  }

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400',
    },
  });
}
