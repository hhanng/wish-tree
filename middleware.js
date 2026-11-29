// Routing Middleware runs before static files, so "/?t=<slug>" can get its own
// link-preview tags (a vercel.json rewrite never fires: index.html already matches "/").
import page from './api/page.js';

export const config = { matcher: '/' };

export default function middleware(req) {
  if (new URL(req.url).searchParams.has('t')) return page(req);
  // No ?t=: fall through to the static index.html.
}
