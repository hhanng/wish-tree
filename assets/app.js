'use strict';

const CFG = window.WISH_TREE_CONFIG;
const PER_TREE = 10;
const ORNAMENTS = ['bow', 'bauble-red', 'bauble-green', 'star', 'bell', 'wreath', 'candle', 'holly', 'candycane', 'snowflake', 'stocking', 'gift'];
// Ten hand-placed spots inside the branches, listed in the order they fill.
const SLOTS = [[405, 668], [322, 520], [540, 750], [255, 780], [486, 535], [398, 858], [582, 935], [225, 945], [402, 418], [405, 1015]];

const STR = {
  loading: 'Loading…', retry: 'Try again', close: 'Close',
  kicker: 'The tree of', title: '{name} — Wish Tree',
  explain_sealed: 'Wishes stay sealed until opening day.',
  explain_open: 'The tree is open.',
  explain_open_guest: 'The tree is open. Only {name} can read the wishes.',
  explain_opening: 'Opening…',
  tabs_label: 'Choose a tree', tab: 'Tree {n}', tree_label: 'Christmas tree with wishes hanging on it',
  count_zero: 'No wishes yet', count_one: '1 wish', count_many: '{n} wishes',
  countdown_label: 'Time until the tree opens', days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds', opens_on: 'Opens {date}',
  send_wish: 'Send a wish', copy_link: 'Copy link', copied: 'Link copied', copy_manual: 'Copy this link:', make_own: 'My tree / Create one',
  cards_label: 'Wishes on this tree', from: 'From {name}', anonymous: 'Anonymous', orn_open: 'Read the wish from {name}',
  cards_error: 'The wishes did not load. Switch tabs or refresh to try again.',
  missing_title: 'No tree here yet', missing_body: 'This link does not match any tree. Check the address, or plant your own.',
  home_empty_title: 'Plant the first tree', home_empty_body: 'Get your own tree, share its link, and let friends hang sealed wishes on it.',
  error_title: 'The tree did not load', error_body: 'Check your connection and try again.',
  w_name: 'Your name', w_name_ph: 'Blank = anonymous', w_message: 'Your wish', w_message_ph: 'Write your wish',
  w_ornament: 'Pick an ornament', hang: 'Hang it on the tree', sending: 'Hanging…',
  wish_empty: 'Write your wish first.', wish_failed: 'Your wish was not saved. Check your connection and try again.',
  done_title: 'Your wish is on the tree', done_sealed: 'Sealed until {date}.', done_open: 'The tree is open, so it can be read now.', done_open_guest: 'Only the owner can read it.', done_close: 'Back to the tree',
  signin_title: 'Plant your tree',
  email: 'Email', send_link: 'Email me a link', sending_link: 'Sending…',
  check_email: 'Check your inbox', link_sent: 'We sent a link to {email}.',
  google: 'Continue with Google', phone: 'Phone number', send_code: 'Text me a code', code: 'Code from the text', verify_code: 'Sign in',
  bad_email: 'Enter a valid email address.', bad_phone: 'Enter the number with its country code, like +84901234567.',
  signin_failed: 'Sign-in did not go through. Try again.', rate_limited: 'Too many sign-in emails. Wait a while and try again.',
  link_expired: 'That sign-in link has expired or was already used. Ask for a new one.', back: 'Back to the tree',
  me_title: 'My tree',
  f_name: 'Your name', f_slug: 'Link name', f_date: 'Opening day', create: 'Plant my tree', creating: 'Planting…',
  bad_name: 'Enter a name, up to 60 characters.', bad_slug: 'Use 3–40 characters: a–z, 0–9 and hyphens, not starting or ending with a hyphen.',
  bad_date: 'Choose a day after today.', slug_taken: 'That link name is taken. Try another one.', create_failed: 'The tree was not created. Try again.',
  your_link: 'Your link', open_tree: 'Open my tree',
  stat_wishes: 'Wishes', stat_date: 'Opens', me_failed: 'Your tree did not load. Refresh to try again.', sign_out: 'Sign out',
  circle_label: 'Which tree', circle_friends: 'Friends', circle_strangers: 'Strangers',
  kicker_strangers: 'A stranger\'s wish for', explain_strangers: 'You found this tree in the forest. Your wish stays anonymous and sealed.',
  w_media: 'Photo or video (optional)', w_media_add: 'Add a photo or video', w_media_remove: 'Remove',
  media_too_big: 'That file is over 50 MB. Try a shorter video.', media_bad: 'Use a photo or a video (JPG, PNG, WebP, GIF, MP4, MOV, WebM).',
  media_failed: 'The photo or video did not upload. Try again, or remove it and send just the words.', media_label: 'Attached to this wish',
  w_anon_note: 'Wishes from the forest are always anonymous.',
  in_forest: 'Show my tree in the forest', in_forest_hint: 'Off: your tree still counts, but strangers can’t find it.',
  forest_toggle_failed: 'That setting was not saved. Try again.',
  forest_you: 'Your tree',
  forest_link: 'The forest', forest_kicker: 'Everyone\'s trees', forest_title: 'The Wish Forest',
  forest_zero: 'No trees yet. Plant the first one.', forest_one: '1 tree planted', forest_many: '{n} trees planted',
  forest_label: 'A forest with one tree for every person who planted one', forest_tree: '{name}, {count}',
  forest_list: 'All trees', forest_plant: 'Plant my tree', forest_error: 'The forest did not load. Refresh to try again.',
  o_bow: 'Red bow', 'o_bauble-red': 'Red bauble', 'o_bauble-green': 'Green bauble', o_star: 'Star', o_bell: 'Bell', o_wreath: 'Wreath',
  o_candle: 'Candle', o_holly: 'Holly', o_candycane: 'Candy cane', o_snowflake: 'Snowflake', o_stocking: 'Stocking', o_gift: 'Gift',
};

/* ---------- small helpers ---------- */

const $ = (id) => document.getElementById(id);
const SVG_NS = 'http://www.w3.org/2000/svg';
const params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// Derived from the current path so a GitHub Pages subpath (/wish-tree/) works.
const BASE = location.origin + location.pathname.replace(/index\.html$/, '');
const treeUrl = (slug) => `${BASE}?t=${encodeURIComponent(slug)}`;

function t(key, vars = {}) {
  // Single pass: braces inside a stranger's name are never expanded again.
  return (STR[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

const formatDate = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

// Every visible string goes through these two. vars.date and vars.nameKey are resolved at paint time.
function paint(el) {
  const { i18n, i18nPh, i18nLabel, date } = el.dataset;
  const vars = { ...el.i18nVars };
  if (vars.date) vars.date = formatDate(vars.date);
  if (vars.nameKey) vars.name = t(vars.nameKey);
  if (i18n) el.textContent = t(i18n, vars);
  if (i18nPh) el.placeholder = t(i18nPh);
  if (i18nLabel) el.setAttribute('aria-label', t(i18nLabel, vars));
  if (date) el.textContent = formatDate(date);
}
function setText(el, key, vars) {
  el.dataset.i18n = key;
  el.i18nVars = vars;
  paint(el);
  el.hidden = false;
}
function applyText() {
  document.querySelectorAll('[data-i18n],[data-i18n-ph],[data-i18n-label],[data-date]').forEach(paint);
  if (state.tree) document.title = t('title', { name: state.tree.owner_name });
}

function show(id) {
  for (const v of ['view-tree', 'view-signin', 'view-me', 'view-message', 'view-forest']) $(v).hidden = v !== id;
  $('loading').hidden = true;
}

function showMessage(titleKey, bodyKey, retry) {
  setText($('message-title'), titleKey);
  setText($('message-body'), bodyKey);
  $('message-retry').hidden = !retry;
  show('view-message');
}

async function copyLink(url, button) {
  try {
    await navigator.clipboard.writeText(url);
    setText(button, 'copied');
    setTimeout(() => setText(button, 'copy_link'), 2000);
  } catch {
    window.prompt(t('copy_manual'), url);
  }
}

// Disables a submit button and swaps its label while a request is in flight.
async function busy(button, busyKey, task) {
  const idle = button.dataset.i18n;
  button.disabled = true;
  setText(button, busyKey);
  try { return await task(); } finally {
    button.disabled = false;
    setText(button, idle);
  }
}

function slugify(name) {
  return name.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40).replace(/-+$/, '');
}
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;
const pad = (n) => String(n).padStart(2, '0');
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// The next 25 December that is still in the future (on the 25th itself, next year's).
function nextChristmas(now = new Date()) {
  const thisYear = new Date(now.getFullYear(), 11, 25);
  return isoDay(thisYear > now ? thisYear : new Date(now.getFullYear() + 1, 11, 25));
}
function timeParts(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}
const treeCount = (wishes) => Math.max(1, Math.ceil(wishes / PER_TREE));

/* ---------- the painted fir ---------- */

function seeded(seed) { // mulberry32: same tree on every load
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Silhouette traced as [y, x] points down each side, plus [x, y] along the hem.
const LEFT = [[240, 392], [305, 366], [355, 322], [405, 298], [480, 270], [532, 232], [575, 268], [655, 214], [705, 198], [760, 138], [800, 188], [875, 190], [940, 122], [1030, 88], [1065, 76], [1095, 150]];
const RIGHT = [[240, 404], [305, 452], [355, 496], [410, 496], [455, 548], [508, 602], [540, 560], [580, 608], [640, 606], [705, 650], [765, 668], [810, 640], [870, 676], [945, 678], [1005, 708], [1055, 736], [1095, 668]];
const HEM = [[85, 1058], [200, 1086], [330, 1074], [460, 1094], [620, 1112], [732, 1058]];

function lerp(points, v) {
  if (v <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i];
    if (v <= a) {
      const [pa, pb] = points[i - 1];
      return pb + ((v - pa) / (a - pa)) * (b - pb);
    }
  }
  return points[points.length - 1][1];
}

// One tapered dry-brush mark from (x, y) along `angle`, with a soft ragged outline.
function brushPath(rand, x, y, angle, len, width) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const bend = (rand() - 0.5) * width * 0.7;
  const profile = [[0, 0.3], [0.07, 0.72], [0.2, 0.95], [0.38, 1], [0.55, 0.9], [0.72, 0.68], [0.87, 0.42], [1, 0.05]];
  const side = (sign) => profile.map(([at, w]) => {
    const half = (w * width) / 2 + (rand() - 0.5) * width * 0.24;
    const off = sign * half + Math.sin(at * Math.PI) * bend;
    const along = at * len + (rand() - 0.5) * 5;
    return [x + dx * along - dy * off, y + dy * along + dx * off];
  });
  const pts = side(1).concat(side(-1).reverse());
  const f = (n) => n.toFixed(1);
  const mid = (i) => {
    const [ax, ay] = pts[i % pts.length], [bx, by] = pts[(i + 1) % pts.length];
    return `${f((ax + bx) / 2)} ${f((ay + by) / 2)}`;
  };
  return `M${mid(0)}${pts.map((_, i) => { const [px, py] = pts[(i + 1) % pts.length]; return `Q${f(px)} ${f(py)} ${mid(i + 1)}`; }).join('')}Z`;
}

function paintTree(group) {
  const rand = seeded(2512);
  const between = (a, b) => a + rand() * (b - a);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const DEEP = ['#2f5a16', '#33601a', '#284d11', '#38641d'];
  const SAGE = ['#65863f', '#6d8e49', '#577935'];
  const add = (d, fill, opacity = 1) => {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', fill);
    if (opacity < 1) p.setAttribute('fill-opacity', opacity.toFixed(2));
    group.append(p);
  };
  // A stroke that droops down and away from the trunk and ends at (ex, ey).
  const droop = (ex, ey, side, len, width, fill, opacity, steep = between(0.55, 1)) => {
    const angle = side > 0 ? steep : Math.PI - steep;
    add(brushPath(rand, ex - Math.cos(angle) * len, ey - Math.sin(angle) * len, angle, len, width), fill, opacity);
  };
  // Calls paint(x, y, side) on a jittered, staggered grid inside the silhouette, top to bottom.
  const scatter = (top, rowGap, colGap, inset, paint) => {
    for (let y = top, row = 0; y <= 1065; y += rowGap, row++) {
      const lo = lerp(LEFT, y) + inset, hi = lerp(RIGHT, y) - inset;
      const n = Math.max(1, Math.round((hi - lo) / colGap));
      for (let i = 0; i < n; i++) {
        const x = lo + ((i + 0.5 + (row % 2 ? 0.28 : -0.28) + between(-0.22, 0.22)) / n) * (hi - lo);
        paint(x, y + between(-10, 10), x + between(-45, 45) < 400 ? -1 : 1);
      }
    }
  };

  // 1. Sage underpainting, kept inside the outline so the edges stay open.
  const under = [];
  for (let y = 300; y <= 1040; y += 22) under.push(`${(lerp(LEFT, y) + between(20, 48)).toFixed(0)} ${y}`);
  under.push('200 1048', '330 1028', '460 1055', '610 1062');
  for (let y = 1040; y >= 300; y -= 22) under.push(`${(lerp(RIGHT, y) - between(20, 48)).toFixed(0)} ${y}`);
  add(`M397 262L${under.join('L')}Z`, '#5d7e3a');

  // 2. Broad, quiet sage marks give the body its grain.
  scatter(320, 42, 78, 34, (x, y, side) => {
    const len = Math.min(between(80, 135), 24 + (y - 240) * 0.55);
    droop(x, y + 28, side, len, len * between(0.2, 0.3), pick(SAGE), between(0.65, 0.9), between(0.75, 1.15));
  });

  // 3. Deep branches along both sides, poking past the outline with gaps between them.
  for (let y = 268; y <= 1080; y += 15) {
    for (const [side, edge] of [[-1, LEFT], [1, RIGHT]]) {
      const x = lerp(edge, y);
      const len = Math.min(between(62, 125), 20 + (y - 240) * 0.6);
      droop(x + side * between(-8, 18), y + between(-6, 14), side, len, len * between(0.17, 0.25), pick(DEEP), between(0.92, 1));
      droop(x - side * between(18, 40), y + between(2, 22), side, len * 0.9, len * 0.2, pick(DEEP), 0.95);
    }
  }
  // The longest bough at the tip of each tier.
  for (const [side, x, y] of [[-1, 262, 548], [-1, 204, 716], [-1, 164, 884], [-1, 70, 1070], [1, 540, 365], [1, 636, 560], [1, 700, 772], [1, 750, 1050]]) {
    droop(x, y, side, 105, 23, pick(DEEP), 1, between(0.38, 0.6));
    droop(x - side * 14, y + 18, side, 80, 17, pick(DEEP), 0.95, between(0.45, 0.7));
  }

  // 4. Separate forest-green strokes laid over the sage.
  scatter(345, 62, 84, 48, (x, y, side) => {
    const len = between(82, 132);
    droop(x + side * 18, y + 44, side, len, len * between(0.17, 0.23), pick(DEEP), between(0.88, 1), between(0.78, 1.18));
    if (rand() < 0.55) droop(x - side * 22, y + 20, side, len * 0.6, len * 0.09, pick(DEEP), 0.8, between(0.8, 1.15));
  });

  // 5. The ragged hem.
  for (let x = 98; x <= 728; x += 15) {
    const side = x < 400 ? -1 : 1;
    const len = between(55, 108);
    droop(x + side * between(0, 18), lerp(HEM, x) + between(-26, 22), side, len, len * between(0.18, 0.26), pick(rand() < 0.2 ? SAGE : DEEP), between(0.9, 1), between(0.35, 0.85));
  }

  // 6. Dry-brush grain: loose flecks outside the edge, pale scratches inside.
  for (let i = 0; i < 130; i++) {
    const y = between(330, 1085);
    const side = rand() < 0.5 ? -1 : 1;
    droop(lerp(side < 0 ? LEFT : RIGHT, y) + side * between(-4, 24), y, side, between(10, 26), between(3, 6), pick(DEEP), between(0.55, 0.9));
  }
  scatter(400, 55, 70, 60, (x, y, side) => droop(x + between(-30, 30), y, side, between(18, 44), between(2.5, 5), '#8aa866', between(0.35, 0.65)));
}

/* ---------- tree view ---------- */

// circle: 'friends' (came by a shared link) or 'strangers' (came from the forest).
const state = { circle: params.get('from') === 'forest' ? 'strangers' : 'friends', tree: null, count: 0, ornaments: [], page: 0, open: false, opening: false, retryAt: 0, rows: new Map() };
let db;

const MEDIA_MAX = 50 * 1024 * 1024; // Supabase storage limit on this plan
const MEDIA_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/x-m4v': 'm4v' };
let attached = null; // { blob, type, kind, preview }

// Phone photos are 3–10 MB; a 1600px JPEG looks the same on a card and uploads in a second.
async function shrinkImage(file) {
  if (file.type === 'image/gif') return file;
  try {
    const bitmap = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bitmap.width * k), height: Math.round(bitmap.height * k) });
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

function mediaElement(kind, url) {
  const el = document.createElement(kind === 'video' ? 'video' : 'img');
  el.className = 'media';
  el.src = url;
  if (kind === 'video') { el.controls = true; el.playsInline = true; el.preload = 'metadata'; } else { el.alt = ''; el.loading = 'lazy'; }
  return el;
}

const ornamentId = (id) => (ORNAMENTS.includes(id) ? id : 'bow'); // database text never reaches href unchecked

function ornamentUse(id, size) {
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#o-${id}`);
  use.setAttribute('color', '#b52824');
  for (const [k, v] of Object.entries({ x: -size / 2, y: -size / 2, width: size, height: size })) use.setAttribute(k, v);
  return use;
}

async function loadSealed() {
  const slug = state.tree.slug;
  const [count, ornaments] = await Promise.all([
    db.rpc('wish_count', { p_slug: slug, p_circle: state.circle }),
    db.rpc('wish_ornaments', { p_slug: slug, p_circle: state.circle }),
  ]);
  if (count.error || ornaments.error) throw count.error || ornaments.error;
  // shortcut: wish_ornaments returns at most 500 rows; later wishes hang as bows until the tree opens.
  state.ornaments = (ornaments.data || []).map((o) => (typeof o === 'string' ? o : o.ornament));
  state.count = Math.max(count.data || 0, state.ornaments.length);
}

// Only ever called once the opening time has passed; Row Level Security is what actually enforces it.
async function fetchRows(page) {
  const from = page * PER_TREE;
  const { data, error } = await db.from('wishes').select('id,display_name,message,ornament,media_path,media_type')
    .eq('tree_id', state.tree.id).eq('circle', state.circle).order('created_at').order('id').range(from, from + PER_TREE - 1);
  if (error) throw error;
  const paths = data.filter((r) => r.media_path).map((r) => r.media_path);
  if (paths.length) {
    // Signed links last an hour; storage only signs them for the owner after opening day.
    const { data: signed, error: signError } = await db.storage.from('wish-media').createSignedUrls(paths, 3600);
    if (signError) console.error(signError);
    const urls = new Map((signed || []).filter((x) => x.signedUrl).map((x) => [x.path, x.signedUrl]));
    for (const r of data) {
      const url = urls.get(r.media_path);
      if (url && url.startsWith(CFG.SUPABASE_URL)) r.media_url = url;
    }
  }
  return data;
}

async function openTree() {
  state.opening = true;
  setText($('explain'), 'explain_opening');
  try {
    await loadSealed();
    state.page = Math.min(state.page, treeCount(state.count) - 1);
    // Only the owner may read wishes (Row Level Security enforces it); visitors see the open tree without cards.
    if (!state.isOwner) {
      state.open = true;
      renderTree({ pop: 'all' });
      return;
    }
    const rows = await fetchRows(state.page);
    // A fast device clock: the server still says sealed, so wait and ask again.
    if (state.count > 0 && rows.length === 0) throw new Error('still sealed');
    state.rows.set(state.page, rows);
    state.open = true;
    renderTree({ pop: 'all', animateCards: true });
  } catch (err) {
    console.warn('Tree not open yet:', err.message);
    state.retryAt = Date.now() + 4000;
  } finally {
    state.opening = false;
  }
}

function tick() {
  if (!state.tree || state.open) return;
  const left = new Date(state.tree.reveal_at) - Date.now();
  const [d, h, m, s] = timeParts(left);
  $('cd-d').textContent = d;
  $('cd-h').textContent = pad(h);
  $('cd-m').textContent = pad(m);
  $('cd-s').textContent = pad(s);
  if (left <= 0 && !state.opening && Date.now() >= state.retryAt) openTree();
}

async function goToPage(page, options = { pop: 'all', animateCards: true }) {
  state.page = page;
  const missing = state.open && state.isOwner && !state.rows.has(page);
  renderTree(missing ? {} : options); // animate once, when everything is there
  if (!missing) return;
  try {
    state.rows.set(page, await fetchRows(page));
    if (state.page === page) renderTree(options);
  } catch (err) {
    console.error(err);
    if (state.page === page) setText($('cards-status'), 'cards_error');
  }
}

// Buttons are only rebuilt when the number of trees changes, so keyboard focus survives.
function renderTabs() {
  const pages = treeCount(state.count);
  const tabs = $('tabs');
  tabs.hidden = pages < 2;
  if (tabs.children.length !== pages) {
    tabs.replaceChildren(...Array.from({ length: pages }, (_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab';
      setText(b, 'tab', { n: i + 1 });
      b.addEventListener('click', () => goToPage(i));
      return b;
    }));
  }
  [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.page)));
}

function focusCard(index) {
  const card = $(`wish-${index}`);
  if (!card) return;
  card.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
  card.focus({ preventScroll: true });
  card.classList.remove('flash');
  void card.offsetWidth; // restart the flash animation
  card.classList.add('flash');
}

// pop: 'all', a slot index, or null.
function renderTree({ pop = null, animateCards = false } = {}) {
  const rows = state.open ? state.rows.get(state.page) : null;
  const first = state.page * PER_TREE;
  const hanging = Math.min(PER_TREE, Math.max(0, state.count - first, rows?.length ?? 0));

  $('ornaments').replaceChildren(...Array.from({ length: hanging }, (_, i) => {
    const row = rows?.[i];
    const id = ornamentId(row ? row.ornament : state.ornaments[first + i]);
    const [x, y] = SLOTS[i];
    const slot = document.createElementNS(SVG_NS, 'g');
    slot.setAttribute('transform', `translate(${x} ${y}) rotate(${(i % 3 - 1) * 6})`);
    slot.setAttribute('class', 'slot');
    slot.dataset.ornament = id;
    const art = document.createElementNS(SVG_NS, 'g');
    art.setAttribute('class', pop === 'all' || pop === i ? 'orn pop' : 'orn');
    if (pop === 'all') art.style.animationDelay = `${i * 55}ms`;
    art.append(ornamentUse(id, 114));
    slot.append(art);
    if (row) {
      const hit = document.createElementNS(SVG_NS, 'circle');
      hit.setAttribute('r', '56');
      hit.setAttribute('class', 'hit');
      slot.append(hit);
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.dataset.i18nLabel = 'orn_open';
      slot.i18nVars = row.display_name ? { name: row.display_name } : { nameKey: 'anonymous' };
      paint(slot);
      slot.addEventListener('click', () => focusCard(i));
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusCard(i); }
      });
    }
    return slot;
  }));

  renderTabs();
  setText($('count'), state.count === 0 ? 'count_zero' : state.count === 1 ? 'count_one' : 'count_many', { n: state.count });
  const strangerGuest = state.circle === 'strangers' && !state.isOwner;
  setText($('explain'), !state.open ? (strangerGuest ? 'explain_strangers' : 'explain_sealed') : state.isOwner ? 'explain_open' : 'explain_open_guest', { name: state.tree.owner_name });
  setText($('tree-kicker'), strangerGuest ? 'kicker_strangers' : 'kicker');
  [...$('circles').children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.circle === state.circle)));
  $('countdown').hidden = state.open;
  if (state.open) $('opens').hidden = true;
  else setText($('opens'), 'opens_on', { date: state.tree.reveal_at });
  $('cards-status').hidden = true;

  const cards = $('cards');
  cards.hidden = !rows?.length;
  cards.classList.toggle('animate', animateCards);
  cards.replaceChildren(...(rows || []).map((row, i) => {
    const li = document.createElement('li');
    li.id = `wish-${i}`;
    li.className = 'card';
    li.tabIndex = -1;
    li.style.animationDelay = `${Math.min(i, 8) * 70}ms`;
    const message = document.createElement('p');
    message.className = 'message';
    message.textContent = row.message;
    const from = document.createElement('p');
    from.className = 'from';
    setText(from, 'from', row.display_name ? { name: row.display_name } : { nameKey: 'anonymous' });
    li.append(message);
    if (row.media_url) li.append(mediaElement(row.media_type, row.media_url));
    li.append(from);
    return li;
  }));
}

/* ---------- wish form ---------- */

let chosen = 'bow';

function chooseOrnament(id, focus) {
  chosen = id;
  for (const b of $('picker').children) {
    const on = b.dataset.id === id;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  }
}

function setupWishForm() {
  const dialog = $('wish-dialog'), form = $('wish-form'), message = $('w-message');
  $('picker').append(...ORNAMENTS.map((id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pick';
    b.dataset.id = id;
    b.dataset.i18nLabel = `o_${id}`;
    b.setAttribute('role', 'radio');
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '-50 -50 100 100');
    svg.setAttribute('aria-hidden', 'true');
    svg.append(ornamentUse(id, 100));
    b.append(svg);
    b.addEventListener('click', () => chooseOrnament(id));
    return b;
  }));
  $('picker').addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = ORNAMENTS.length;
    chooseOrnament(ORNAMENTS[(ORNAMENTS.indexOf(chosen) + step + n) % n], true);
  });
  chooseOrnament('bow');

  const counter = () => { $('w-count').textContent = `${message.value.length} / 600`; };

  const clearMedia = () => {
    if (attached?.preview) URL.revokeObjectURL(attached.preview);
    attached = null;
    $('w-file').value = '';
    $('media-preview').replaceChildren();
    $('media-chosen').hidden = true;
    $('media-add').hidden = false;
  };
  $('media-add').addEventListener('click', () => $('w-file').click());
  $('media-remove').addEventListener('click', clearMedia);
  $('w-file').addEventListener('change', async () => {
    const file = $('w-file').files[0];
    $('wish-error').hidden = true;
    if (!file) return;
    const kind = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : null;
    if (!kind) { clearMedia(); setText($('wish-error'), 'media_bad'); return; }
    const blob = kind === 'image' ? await shrinkImage(file) : file;
    if (!MEDIA_EXT[blob.type]) { clearMedia(); setText($('wish-error'), 'media_bad'); return; }
    if (blob.size > MEDIA_MAX) { clearMedia(); setText($('wish-error'), 'media_too_big'); return; }
    if (attached?.preview) URL.revokeObjectURL(attached.preview);
    attached = { blob, type: blob.type, kind, preview: URL.createObjectURL(blob) };
    $('media-preview').replaceChildren(mediaElement(kind, attached.preview));
    $('media-chosen').hidden = false;
    $('media-add').hidden = true;
  });
  message.addEventListener('input', counter);

  $('wish-btn').addEventListener('click', () => {
    if (!$('wish-done').hidden) { // previous wish was sent: start a fresh one
      form.reset();
      counter();
      clearMedia();
      chooseOrnament('bow');
      $('wish-done').hidden = true;
      form.hidden = false;
    }
    $('wish-error').hidden = true;
    const anon = state.circle === 'strangers';
    $('w-name-block').hidden = anon;
    $('w-anon-note').hidden = !anon;
    dialog.showModal();
  });
  $('wish-close').addEventListener('click', () => dialog.close());
  $('done-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // backdrop

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = $('wish-submit');
    if (button.disabled) return;
    const wish = {
      tree_id: state.tree.id,
      display_name: state.circle === 'strangers' ? null : $('w-name').value.trim() || null,
      message: message.value.trim(),
      ornament: chosen,
      circle: state.circle,
    };
    const media = attached;
    if (!wish.message) { setText($('wish-error'), 'wish_empty'); message.focus(); return; }
    $('wish-error').hidden = true;
    const ok = await busy(button, 'sending', async () => {
      try {
        if (media) {
          const path = `${state.tree.id}/${crypto.randomUUID()}.${MEDIA_EXT[media.type]}`;
          const up = await db.storage.from('wish-media').upload(path, media.blob, { contentType: media.type, upsert: false });
          if (up.error) { console.error(up.error); return 'media_failed'; }
          wish.media_path = path;
          wish.media_type = media.kind;
        }
        // No .select(): the row is unreadable until the tree opens.
        const { error } = await db.from('wishes').insert(wish);
        if (error) console.error(error);
        return !error;
      } catch (err) {
        console.error(err);
        return false;
      }
    });
    if (ok !== true) { setText($('wish-error'), ok || 'wish_failed'); return; }
    if (media) wish.media_url = media.preview; // the sender's own copy, for the owner's open tree

    const index = state.count;
    state.ornaments[index] = wish.ornament;
    state.count += 1;
    const page = Math.floor(index / PER_TREE), slot = index % PER_TREE;
    if (state.open && state.isOwner) {
      const rows = state.rows.get(page);
      if (rows) { if (rows.length < PER_TREE) rows.push(wish); } else if (slot === 0) state.rows.set(page, [wish]);
    }
    goToPage(page, { pop: slot });

    form.hidden = true;
    $('done-use').setAttribute('href', `#o-${wish.ornament}`);
    setText($('done-body'), !state.open ? 'done_sealed' : state.isOwner ? 'done_open' : 'done_open_guest', { date: state.tree.reveal_at });
    $('wish-done').hidden = false;
    $('done-title').focus();
  });
}

async function treeView() {
  const slug = (params.get('t') || CFG.FEATURED_SLUG || '').toLowerCase();
  const { data, error } = await db.from('trees').select('id,slug,owner_id,owner_name,reveal_at').eq('slug', slug).maybeSingle();
  if (error) throw error;
  if (!data) {
    if (params.get('t')) showMessage('missing_title', 'missing_body');
    else showMessage('home_empty_title', 'home_empty_body');
    return;
  }
  state.tree = data;
  // UI hint only; the database decides who may read wishes.
  const { data: { session } } = await db.auth.getSession();
  state.isOwner = !!session && session.user.id === data.owner_id;
  await loadSealed();

  document.title = t('title', { name: data.owner_name });
  $('owner-name').textContent = data.owner_name;
  $('make-link').href = `?view=me&t=${encodeURIComponent(data.slug)}`;
  $('copy-btn').addEventListener('click', () => copyLink(treeUrl(data.slug), $('copy-btn')));
  paintTree($('foliage'));
  setupWishForm();
  setupCircles();

  const due = new Date(data.reveal_at) <= Date.now();
  renderTree({ pop: due ? null : 'all' });
  applyText();
  show('view-tree');
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);
}

// Owners can flip between the friends' tree and the strangers' tree. Visitors only see the one they came by.
function setupCircles() {
  const box = $('circles');
  box.hidden = !state.isOwner || !CFG.ENABLE_FOREST; // strangers only arrive through the forest
  for (const b of box.children) {
    b.addEventListener('click', async () => {
      if (b.dataset.circle === state.circle) return;
      state.circle = b.dataset.circle;
      state.page = 0;
      state.rows = new Map();
      try { await loadSealed(); } catch (err) { console.error(err); }
      if (state.open) await goToPage(0);
      else renderTree({ pop: 'all' });
    });
  }
}

/* ---------- sign in + my tree ---------- */

function signInView(linkFailed) {
  const redirect = `${BASE}?view=me`;
  const errorBox = $('signin-error');
  const fail = (error) => {
    console.error(error);
    setText(errorBox, error?.status === 429 ? 'rate_limited' : 'signin_failed');
  };
  if (linkFailed) setText(errorBox, 'link_expired');
  if (params.get('t')) $('back-link').href = treeUrl(params.get('t'));

  if (CFG.ENABLE_EMAIL) $('email-form').hidden = false;

  $('email-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('email'), email = input.value.trim();
    if (!email || !input.checkValidity()) { setText(errorBox, 'bad_email'); return; }
    errorBox.hidden = true;
    const { error } = await busy(e.submitter, 'sending_link', () =>
      db.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } }));
    if (error) return fail(error);
    $('email-form').hidden = true;
    setText($('email-sent-body'), 'link_sent', { email });
    $('email-sent').hidden = false;
  });

  if (CFG.ENABLE_GOOGLE) {
    $('google-btn').hidden = false;
    // With no email form above it, Google is the main action, not an alternative.
    if (!CFG.ENABLE_EMAIL) $('google-btn').classList.replace('btn-glass', 'btn-primary');
    $('google-btn').addEventListener('click', async () => {
      const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirect } });
      if (error) fail(error);
    });
  }

  if (CFG.ENABLE_PHONE) {
    $('phone-block').hidden = false;
    let phone = '';
    $('phone-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      phone = $('phone').value.replace(/[\s().-]/g, '');
      if (!/^\+[1-9]\d{7,14}$/.test(phone)) { setText(errorBox, 'bad_phone'); return; }
      errorBox.hidden = true;
      const { error } = await busy(e.submitter, 'sending_link', () => db.auth.signInWithOtp({ phone }));
      if (error) return fail(error);
      $('otp-form').hidden = false;
      $('otp').focus();
    });
    $('otp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const { error } = await busy(e.submitter, 'sending_link', () =>
        db.auth.verifyOtp({ phone, token: $('otp').value.trim(), type: 'sms' }));
      if (error) return fail(error);
      location.assign(redirect);
    });
  }
  show('view-signin');
}

async function showMyTree(tree) {
  const url = treeUrl(tree.slug);
  $('create-form').hidden = true;
  $('my-tree').hidden = false;
  $('share-url').value = url;
  $('share-open').href = url;
  $('stat-date').dataset.date = tree.reveal_at;
  paint($('stat-date'));
  $('share-url').addEventListener('focus', (e) => e.target.select());
  $('share-copy').addEventListener('click', () => copyLink(url, $('share-copy')));
  const toggle = $('in-forest');
  toggle.checked = tree.in_forest !== false;
  toggle.addEventListener('change', async () => {
    toggle.disabled = true;
    const { error } = await db.from('trees').update({ in_forest: toggle.checked }).eq('id', tree.id);
    toggle.disabled = false;
    if (error) { console.error(error); toggle.checked = !toggle.checked; setText($('me-error'), 'forest_toggle_failed'); }
    else $('me-error').hidden = true;
  });
  const counts = await Promise.all(['friends', 'strangers'].map((c) => db.rpc('wish_count', { p_slug: tree.slug, p_circle: c })));
  if (!counts.some((r) => r.error)) $('stat-count').textContent = counts[0].data + counts[1].data;
}

function setupCreateForm(user) {
  const name = $('f-name'), slug = $('f-slug'), date = $('f-date'), errorBox = $('create-error');
  let slugTouched = false;
  const preview = () => { $('slug-preview').textContent = treeUrl(slug.value || '…'); };
  name.addEventListener('input', () => {
    if (slugTouched) return;
    const s = slugify(name.value);
    slug.value = s.length > 0 && s.length < 3 ? `${s}-tree` : s;
    preview();
  });
  slug.addEventListener('input', () => {
    slugTouched = true;
    slug.value = slug.value.toLowerCase();
    preview();
  });
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  date.min = isoDay(tomorrow);
  date.value = nextChristmas();
  preview();
  $('create-form').hidden = false;

  $('create-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = $('create-btn');
    if (button.disabled) return;
    const ownerName = name.value.trim();
    const revealAt = new Date(`${date.value}T00:00:00`); // midnight, owner's local time
    const problem = !ownerName ? 'bad_name' : !SLUG_RE.test(slug.value) ? 'bad_slug' : !(revealAt > new Date()) ? 'bad_date' : null;
    if (problem) { setText(errorBox, problem); return; }
    errorBox.hidden = true;
    const { data, error } = await busy(button, 'creating', () => db.from('trees')
      .insert({ owner_id: user.id, slug: slug.value, owner_name: ownerName, reveal_at: revealAt.toISOString() })
      .select().single());
    if (!error) return showMyTree(data);
    console.error(error);
    if (error.code === '23505' && /owner_id/.test(error.message)) location.reload(); // planted in another tab
    else setText(errorBox, error.code === '23505' ? 'slug_taken' : 'create_failed');
  });
}

async function meView(linkFailed) {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return signInView(linkFailed);
  $('signout-btn').addEventListener('click', async () => {
    await db.auth.signOut({ scope: 'local' });
    location.assign(`${BASE}?view=me`);
  });
  show('view-me');
  const { data, error } = await db.from('trees').select('*').eq('owner_id', session.user.id).maybeSingle();
  if (error) { console.error(error); setText($('me-error'), 'me_failed'); return; }
  if (data) await showMyTree(data);
  else setupCreateForm(session.user);
}

/* ---------- the forest: one small pine per planted tree ---------- */

function hashSlug(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
const countText = (n) => t(n === 0 ? 'count_zero' : n === 1 ? 'count_one' : 'count_many', { n });

// Spots spread over the hills, back (small) to front (big). Same layout on every load for a given width.
// The scene is as wide as the screen's shape allows (forestFrame), so a phone in
// portrait gets a narrow scene with every tree in view instead of a crop of the middle of a wide one.
function forestSpots(n, width = 1000) {
  const rand = seeded(1225), spots = [];
  const minGap = Math.max(15, 260 / Math.sqrt(Math.max(n, 1))) * Math.sqrt(width / 1000);
  const pad = width >= 1000 ? 20 : 12 + width * 0.03;
  for (let i = 0; i < n; i++) {
    let best = null;
    for (let tries = 0; tries < 24; tries++) {
      const depth = rand(); // 0 = far, 1 = near
      const c = { x: pad + rand() * (width - pad * 2), depth };
      c.y = 250 + depth * 300 + Math.sin(c.x / 140) * 12;
      const gap = Math.min(...spots.map((o) => Math.hypot(o.x - c.x, (o.y - c.y) * 1.6)), Infinity);
      if (!best || gap > best.gap) best = { ...c, gap };
      if (gap > minGap) break;
    }
    spots.push(best);
  }
  return spots;
}

// The scene's box in viewBox units for the forest's box on screen: { top, width }, always reaching
// down to y = 590. Desktop keeps the original 0 90 1000 500. Portrait trims sky so the trees get bigger.
function forestFrame() {
  const box = $('forest').getBoundingClientRect();
  if (!box.width || !box.height) return { top: 90, width: 1000 };
  const aspect = box.width / box.height;
  if (500 * aspect < 1000) { // portrait and narrow windows
    const top = aspect < 1 ? 160 : 90;
    return { top, width: Math.max(240, Math.round((590 - top) * aspect)) };
  }
  return { top: 90, width: 500 * aspect > 1200 ? Math.min(3200, Math.round(500 * aspect)) : 1000 }; // very wide: phone on its side
}

const forestScale = (n, width) => Math.max(0.3, Math.min(1.8, (4.5 * Math.sqrt(width / 1000)) / Math.sqrt(Math.max(n, 1))));

function pine(tree, spot, scale) {
  const rand = seeded(hashSlug(tree.slug));
  const a = document.createElementNS(SVG_NS, 'a');
  a.setAttribute('href', `?t=${encodeURIComponent(tree.slug)}&from=forest`);
  a.setAttribute('class', 'pine');
  a.setAttribute('aria-label', t('forest_tree', { name: tree.owner_name, count: countText(tree.wishes) }));
  const h = (70 + rand() * 30) * scale, w = h * (0.52 + rand() * 0.12);
  const { x, y } = spot;
  const shade = 0.55 + spot.depth * 0.45; // far trees fade into the night
  const greens = ['#2f5a16', '#38641d', '#4a7428', '#57802b'];
  const g = document.createElementNS(SVG_NS, 'g');
  g.setAttribute('opacity', shade.toFixed(2));
  const add = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    g.append(el);
    return el;
  };
  add('rect', { x: (x - w * 0.06).toFixed(1), y: (y - h * 0.12).toFixed(1), width: (w * 0.12).toFixed(1), height: (h * 0.14).toFixed(1), fill: '#5a3420' });
  for (let tier = 0; tier < 3; tier++) {
    const top = y - h * (1 - tier * 0.26), base = y - h * (0.1 + (2 - tier) * 0.2);
    const half = w * (0.3 + tier * 0.12) * (0.9 + rand() * 0.2);
    add('path', {
      d: `M${x.toFixed(1)} ${top.toFixed(1)}L${(x + half).toFixed(1)} ${base.toFixed(1)}Q${x.toFixed(1)} ${(base + h * 0.05).toFixed(1)} ${(x - half).toFixed(1)} ${base.toFixed(1)}Z`,
      fill: greens[(tier + Math.floor(rand() * 2)) % greens.length],
    });
  }
  // One bead per wish, up to six, so busy trees look busier.
  const beads = ['#d2273b', '#ecbd62', '#f7f0e2', '#c0302a'];
  for (let i = 0; i < Math.min(tree.wishes, 6); i++) {
    const v = 0.25 + rand() * 0.6, by = y - h * (1 - v) - h * 0.1;
    const spread = w * 0.5 * v * 0.8;
    add('circle', { cx: (x + (rand() * 2 - 1) * spread).toFixed(1), cy: by.toFixed(1), r: (2.2 * scale + 1).toFixed(1), fill: beads[i % beads.length] });
  }
  add('circle', { cx: x.toFixed(1), cy: (y - h).toFixed(1), r: (3.4 * scale + 1).toFixed(1), fill: '#ecbd62', class: 'pine-star' });
  a.append(g);
  return a;
}

// Phones have no hover: the first tap on a pine shows its name, a second tap on the same pine opens it.
let lastPointer = 'mouse';
addEventListener('pointerdown', (e) => {
  lastPointer = e.pointerType;
  const tip = $('forest-tip');
  if (tip && !tip.hidden && !e.target.closest?.('.pine')) hideTip();
}, true);
function hideTip() {
  const tip = $('forest-tip');
  tip.hidden = true;
  delete tip.dataset.slug;
  document.querySelectorAll('.pine.picked').forEach((el) => el.classList.remove('picked'));
}

// One pine on the hills, linked to its tree. Kept in back-to-front order so near trees overlap far ones.
function plantPine(tree, spot, scale, { grow = false, mine = false, width = 1000 } = {}) {
  const group = $('forest-trees'), tip = $('forest-tip'), wrap = $('forest-wrap');
  const el = pine(tree, spot, scale * (0.55 + spot.depth * 0.6));
  el.dataset.y = spot.y;
  el.dataset.slug = tree.slug;
  if (mine) el.classList.add('mine');
  if (grow && !reducedMotion.matches) el.classList.add('grow');
  const showTip = () => {
    tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: tree.owner_name }), document.createTextNode(countText(tree.wishes)));
    hideTip();
    tip.dataset.slug = tree.slug;
    tip.hidden = false;
    if (lastPointer === 'touch') el.classList.add('picked');
    const box = el.querySelector('g').getBoundingClientRect(), outer = wrap.getBoundingClientRect();
    const half = tip.offsetWidth / 2 + 6; // keep the label inside the screen near the edges
    const left = Math.min(Math.max(box.left + box.width / 2 - outer.left, half), outer.width - half);
    tip.style.left = `${left}px`;
    tip.style.top = `${Math.max(box.top - outer.top, tip.offsetHeight + 8)}px`;
  };
  el.addEventListener('mouseenter', () => { if (lastPointer === 'mouse') showTip(); });
  el.addEventListener('focus', () => { if (lastPointer !== 'touch') showTip(); });
  el.addEventListener('mouseleave', () => { if (lastPointer === 'mouse') hideTip(); });
  el.addEventListener('blur', hideTip);
  el.addEventListener('click', (e) => {
    if (lastPointer === 'mouse' || tip.dataset.slug === tree.slug) return;
    e.preventDefault();
    showTip();
  });
  const before = [...group.children].find((c) => Number(c.dataset.y) > spot.y);
  group.insertBefore(el, before || null);
  if (mine) {
    // Glow with an SVG filter and a halo instead of CSS filter: phones' Safari ignores CSS filters inside SVG.
    const inner = el.querySelector('g');
    inner.setAttribute('filter', 'url(#mine-glow)');
    const box = inner.getBBox();
    const halo = document.createElementNS(SVG_NS, 'ellipse');
    halo.setAttribute('cx', (box.x + box.width / 2).toFixed(1));
    halo.setAttribute('cy', (box.y + box.height * 0.55).toFixed(1));
    halo.setAttribute('rx', (box.width * 1.25).toFixed(1));
    halo.setAttribute('ry', (box.height * 0.95).toFixed(1));
    halo.setAttribute('fill', 'url(#mine-halo)');
    halo.setAttribute('class', 'mine-halo');
    el.prepend(halo);
    // Label size in screen pixels, whatever the scene's width.
    const unit = width / ($('forest').getBoundingClientRect().width || width);
    const size = (width >= 1000 ? 14 : 11.5) * unit;
    const label = document.createElementNS(SVG_NS, 'text');
    label.setAttribute('x', (box.x + box.width / 2).toFixed(1));
    label.setAttribute('y', (box.y - size * 0.9).toFixed(1));
    label.setAttribute('class', 'mine-label');
    label.style.fontSize = `${size.toFixed(2)}px`;
    label.style.letterSpacing = `${(size * 0.18).toFixed(2)}px`;
    label.textContent = t('forest_you').toUpperCase();
    el.append(label);
    const lb = label.getBBox(), margin = 6; // never cut off at the sides
    if (lb.x < margin) label.setAttribute('x', (box.x + box.width / 2 + margin - lb.x).toFixed(1));
    else if (lb.x + lb.width > width - margin) label.setAttribute('x', (box.x + box.width / 2 - (lb.x + lb.width - width + margin)).toFixed(1));
  }
}

function showTotal(total) {
  setText($('forest-count'), total === 0 ? 'forest_zero' : total === 1 ? 'forest_one' : 'forest_many', { n: total.toLocaleString('en') });
}

async function forestView() {
  document.title = t('forest_title');
  show('view-forest');
  const status = $('forest-status');
  setText(status, 'loading');
  const { data: { session } } = await db.auth.getSession();
  const [listed, total, own] = await Promise.all([
    db.rpc('forest'),
    db.rpc('tree_total'),
    session ? db.from('trees').select('slug').eq('owner_id', session.user.id).maybeSingle() : { data: null },
  ]);
  if (listed.error) { console.error(listed.error); setText(status, 'forest_error'); return; }
  const trees = listed.data || [];
  const mySlug = own.data?.slug;
  let count = total.error ? trees.length : total.data;
  status.hidden = true;
  showTotal(count);

  // Lay the forest out for the screen's shape, and again when it rotates or resizes.
  let width = 0, scale = 1;
  const layout = () => {
    const frame = forestFrame();
    if (frame.width === width) return;
    width = frame.width;
    $('forest').setAttribute('viewBox', `0 ${frame.top} ${width} ${590 - frame.top}`);
    hideTip();
    $('forest-trees').replaceChildren();
    const spots = forestSpots(trees.length, width);
    scale = forestScale(trees.length, width);
    trees.forEach((tree, i) => plantPine(tree, spots[i], scale, { mine: tree.slug === mySlug, width }));
  };
  layout();
  let pending = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(layout);
  });

  // A tree planted while someone is looking grows in on the spot.
  db.channel('forest')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'trees' }, ({ new: row }) => {
      if (!row?.slug || trees.some((x) => x.slug === row.slug)) return;
      count += 1;
      showTotal(count);
      if (row.in_forest === false) return;
      const tree = { slug: row.slug, owner_name: row.owner_name, wishes: 0 };
      trees.push(tree);
      plantPine(tree, forestSpots(trees.length, width)[trees.length - 1], scale, { grow: true, width });
    })
    .subscribe();
}

/* ---------- snow ---------- */

function startSnow() {
  const canvas = $('snow'), ctx = canvas.getContext('2d');
  let flakes = [], w = 0, h = 0, frame = 0, last = 0;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.y += f.speed * dt;
      f.phase += dt * 0.8;
      f.x += Math.sin(f.phase) * f.sway * dt;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      f.x = (f.x + w) % w;
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 7);
      ctx.fill();
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, w, h);
    canvas.hidden = reducedMotion.matches;
    if (reducedMotion.matches) return;
    flakes = Array.from({ length: w < 600 ? 100 : 140 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.9,
      speed: 14 + Math.random() * 30, sway: 6 + Math.random() * 16, phase: Math.random() * 7, alpha: 0.25 + Math.random() * 0.55,
    }));
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }
  addEventListener('resize', resize);
  reducedMotion.addEventListener('change', sync);
  resize();
  sync();
}

/* ---------- boot ---------- */

async function main() {
  startSnow();
  $('home-link').href = BASE;
  if (!CFG.ENABLE_FOREST) document.querySelectorAll('.forest-only').forEach((el) => { el.hidden = true; });
  $('message-retry').addEventListener('click', () => location.reload());
  applyText();
  // Read before createClient(), which consumes the URL fragment. A magic link that falls back
  // to the site root (no ?view=me) must still land on the owner's page.
  const linkFailed = /[#&]error(_code|_description)?=/.test(location.hash);
  const fromLink = linkFailed || /[#&]access_token=/.test(location.hash);
  try {
    db = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { flowType: 'implicit' } });
    if (params.get('view') === 'me' || fromLink) await meView(linkFailed);
    else if (params.get('view') === 'forest') await forestView();
    else await treeView();
  } catch (err) {
    console.error(err);
    showMessage('error_title', 'error_body', true);
  }
}

main();
