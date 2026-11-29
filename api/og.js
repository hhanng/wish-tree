// GET /api/og?t=<slug> → 1200×630 PNG link-preview card: "The tree of <owner name>".
// The name is looked up from the slug, so nobody can make the site render arbitrary text.
import { readFile } from 'node:fs/promises';
import { ImageResponse } from '@vercel/og';
import { readSlug, findTree } from './_tree.js';

// Node.js runtime: the edge runtime refuses to compile @vercel/og's WebAssembly outside Next.js.

// Each file is the Latin, Latin Extended and Vietnamese subsets merged into one font,
// so names like "Nguyễn" shape cleanly instead of switching fonts mid-word.
const FONT_FILES = [
  ['Cormorant', 600, 'normal', 'cormorant-600.woff'],
  ['Cormorant', 500, 'italic', 'cormorant-500-italic.woff'],
  ['Inter', 400, 'normal', 'inter-400.woff'],
];

const load = (u) => readFile(u).then((b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
const FONT_DATA = {
  'cormorant-600.woff': load(new URL('../assets/fonts/cormorant-600.woff', import.meta.url)),
  // The two fonts below are cut down to the fixed lines they draw, to stay under the 1 MB edge limit.
  'cormorant-500-italic.woff': load(new URL('../assets/fonts/cormorant-500-italic.woff', import.meta.url)),
  'inter-400.woff': load(new URL('../assets/fonts/inter-400.woff', import.meta.url)),
};
const BASE_IMAGE = load(new URL('../assets/og-base.jpg', import.meta.url));

export async function GET(req) {
  const url = new URL(req.url);
  const tree = await findTree(readSlug(url));
  if (!tree) return Response.redirect(new URL('/assets/og-image.png', url), 302);

  // Read from the function bundle (see includeFiles in vercel.json), not fetched from the site.
  const [fonts, base] = await Promise.all([
    Promise.all(FONT_FILES.map(async ([name, weight, style, file]) => ({ name, weight, style, data: await FONT_DATA[file] }))),
    BASE_IMAGE,
  ]);

  const name = tree.owner_name.trim();
  const size = name.length <= 10 ? 84 : name.length <= 18 ? 68 : name.length <= 28 ? 54 : 44;

  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: { width: 1200, height: 630, display: 'flex', position: 'relative' },
        children: [
          { type: 'img', props: { src: base, width: 1200, height: 630, style: { position: 'absolute', top: 0, left: 0 } } },
          {
            type: 'div',
            props: {
              style: { position: 'absolute', left: 408, top: 0, height: 630, width: 740, display: 'flex', flexDirection: 'column', justifyContent: 'center' },
              children: [
                { type: 'div', props: { style: { fontFamily: 'Cormorant', fontStyle: 'italic', fontWeight: 500, fontSize: 26, color: '#e8b64c' }, children: 'The tree of' } },
                { type: 'div', props: { style: { fontFamily: 'Cormorant', fontWeight: 600, fontSize: size, color: '#f6f0e4', lineHeight: 1.1, marginTop: 4 }, children: name } },
                { type: 'div', props: { style: { fontFamily: 'Inter', fontSize: 18, color: '#c9cbe3', marginTop: 14 }, children: 'Wishes stay sealed until opening day.' } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts,
      headers: { 'cache-control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
    },
  );
}
