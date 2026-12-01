// Pure, deterministic layout. Same file list in, same map out, regardless of input order.
//
// The city is a street grid of neighbourhoods, laid out in one pass over the tree (no searching for a best fit):
//   * A building's footprint is lines of code times one constant for the whole city (`k`), at a bounded aspect ratio. Exactly.
//   * A folder is a block. Its sub-folders come first, then its files, each in name order, wrapped into rows left to right:
//     a row ends when the next item would overrun the block's target width. Nothing is reordered to fit better.
//   * Whatever a row does not use (beside a short item, after the last one in a row) is dead space, and it is kept: it is handed
//     back as `parks`, so the scene can fill it with trees instead of leaving a hole. Roads are the gaps between blocks, wider the
//     higher up the folder is.
//   * The city is as big as it needs to be and need not be a rectangle: it is centred on WORLD, and may reach past it.
// Cost: O(N) in the number of files (plus the sort of the paths, skipped when they arrive sorted, as the hub's trees do).
export const WORLD = { w: 1000, h: 640 };
export const COVER = 0.4;                // the share of the city's area that is meant to be buildings; sets the scale `k`
export const MAX_ASPECT = 1.6;           // the longest side of a footprint over its shortest
const MIN_SIDE = 0.6;                    // a footprint's shorter side never goes below this, so a one-line file is still a visible (if tiny) building

export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

export function buildingHeight(loc, complexity) { return 3 + Math.sqrt(loc) * (0.5 + 0.7 * Math.min(1, complexity / 38)); }

const sortedByPath = (files) => { for (let i = 1; i < files.length; i++) if (!(files[i - 1].path < files[i].path)) return false; return true; };

const inPathOrder = (files) => (sortedByPath(files) ? files : [...files].sort((a, b) => (a.path < b.path ? -1 : 1)));

function buildTree(files) {
  const root = { name: '', path: '', depth: 0, dirs: new Map(), files: [] };
  for (const f of files) {
    const parts = f.path.split('/');
    let n = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!n.dirs.has(parts[i])) n.dirs.set(parts[i], { name: parts[i], path: parts.slice(0, i + 1).join('/'), dirs: new Map(), files: [] });
      n = n.dirs.get(parts[i]);
    }
    n.files.push({ ...f, name: parts[parts.length - 1] });
  }
  return root;
}
// a/b with a single child dir and no files collapses into one plate named "a/b"
function collapse(n) {
  for (const [k, d] of n.dirs) {
    let cur = d;
    while (cur.dirs.size === 1 && cur.files.length === 0) { const only = [...cur.dirs.values()][0]; only.name = cur.name + '/' + only.name; cur = only; }
    n.dirs.set(k, cur);
    collapse(cur);
  }
}

export function squarify(items, x, y, w, h, place) {
  const total = items.reduce((a, i) => a + i.value, 0);
  if (!(total > 0) || w <= 0 || h <= 0) return;
  const sc = (w * h) / total;
  items = items.slice().sort((a, b) => b.value - a.value || (a.key < b.key ? -1 : 1));
  items.forEach((i) => { i._a = i.value * sc; });
  let cx = x, cy = y, cw = w, ch = h, row = [];
  const worst = (rw, side) => { const s = rw.reduce((a, i) => a + i._a, 0), mx = Math.max(...rw.map((i) => i._a)), mn = Math.min(...rw.map((i) => i._a)); return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn)); };
  const flush = () => {
    if (!row.length) return;
    const s = row.reduce((a, i) => a + i._a, 0);
    if (cw >= ch) { const rw = s / ch; let yy = cy; row.forEach((i) => { const hh = i._a / rw; place(i, cx, yy, rw, hh); yy += hh; }); cx += rw; cw -= rw; }
    else { const rh = s / cw; let xx = cx; row.forEach((i) => { const ww = i._a / rh; place(i, xx, cy, ww, rh); xx += ww; }); cy += rh; ch -= rh; }
    row = [];
  };
  const rest = items.slice();
  while (rest.length) {
    const side = Math.min(cw, ch), c = rest[0];
    if (!row.length || worst(row.concat(c), side) <= worst(row, side)) { row.push(c); rest.shift(); } else flush();
  }
  flush();
}


// Spacing is measured in B, the side of an average building, so a city of many small files gets narrow roads and a city of a few huge
// ones gets wide roads: the proportions hold at every scale.
/** Road between blocks, by how high up the folder is: the top-level districts get a boulevard, deep folders a lane. */
const roadAt = (depth, B) => B * (depth <= 1 ? 1.5 : depth === 2 ? 0.95 : depth === 3 ? 0.6 : 0.4);
/** The kerb round a district and the room for its name. */
const kerbAt = (depth, B) => (depth <= 0 ? 0 : B * (depth === 1 ? 0.4 : 0.22));
const headAt = (depth, B) => (depth <= 0 ? 0 : Math.max(5, B * (depth === 1 ? 1.1 : depth === 2 ? 0.7 : 0.45)));
const RATIO = 2.2;                       // how different in height two neighbours in a row may be
const MIN_PARK = 2.5;                    // dead space smaller than this in either direction is just ground

/** One file's footprint: its area is loc * k, its shape is set by the path (so it never changes), and no side is more than MAX_ASPECT times the other. */
export function footprintOf(path, loc, k) {
  const h = hash(path), side = Math.sqrt(Math.max(1, loc) * k), a = 1 + (MAX_ASPECT - 1) * ((h % 1000) / 1000);
  let w = side * Math.sqrt(a), d = side / Math.sqrt(a);
  if (h & 0x10000) [w, d] = [d, w];
  if (Math.min(w, d) < MIN_SIDE) { const f = MIN_SIDE / Math.min(w, d); w *= f; d *= f; }   // only for files too small to see; the rest are exact
  return { w, d };
}

/** `spacing` scales the roads, kerbs and name bands (1 for the map; the world view's little cities use less, since they are only seen from far away). */
export function buildLayout(files, world = WORLD, { spacing = 1 } = {}) {
  files = inPathOrder(files);              // every sum below is taken in this order, so the same files in any order give bit-for-bit the same city
  const root = buildTree(files);
  collapse(root);
  const total = files.reduce((a, f) => a + Math.max(1, f.loc), 0), k = total > 0 ? (COVER * world.w * world.h) / total : 1;
  const typical = Math.exp(files.reduce((a, f) => a + Math.log(Math.max(1, f.loc)), 0) / Math.max(1, files.length));   // the geometric mean: giants do not drag it up
  const B = Math.max(3, Math.sqrt(typical * k)), sp = B * spacing;                  // the side of a typical building, and the unit the roads are measured in

  // ---- pass 1, bottom up: how big is each block, and where inside it does each item stand? ----
  function measure(n, depth) {
    const items = [];
    for (const d of n.dirs.values()) { const m = measure(d, depth + 1); items.push({ dir: d, w: m.w, h: m.h, group: 0 }); }
    for (const f of n.files) {
      const fp = footprintOf(f.path, f.loc, k), yard = Math.max(1, Math.min(fp.w, fp.d) * 0.14);       // a strip of ground round every building
      items.push({ file: f, fp, yard, w: fp.w + yard * 2, h: fp.d + yard * 2, group: 1 });
    }
    const road = roadAt(depth + 1, sp), kerb = kerbAt(depth, sp), head = headAt(depth, sp);
    let area = 0, widest = 0; for (const it of items) { area += (it.w + road) * (it.h + road); widest = Math.max(widest, it.w); }
    const target = Math.max(widest, Math.sqrt(area) * 1.25), rows = [];
    let row = null;
    for (const it of items) {
      if (!row || row.group !== it.group || (row.x > 0 && (row.x + it.w > target || it.h > row.h * RATIO || it.h * RATIO < row.h))) {   // a new row when it would overrun, or when its height is far from the row's (a short item beside a tall one leaves a hole)
       row = { y: rows.length ? rows[rows.length - 1].y + rows[rows.length - 1].h + road : 0, x: 0, h: 0, group: it.group, items: [] }; rows.push(row); }
      it.x = row.x; row.x += it.w + road; row.h = Math.max(row.h, it.h); row.items.push(it);
    }
    let inner = 0; for (const r of rows) inner = Math.max(inner, r.x - road);
    for (const r of rows) for (const it of r.items) it.y = r.y;
    const last = rows[rows.length - 1];
    n.m = { rows, kerb, head, w: inner + kerb * 2, h: (last ? last.y + last.h : 0) + kerb * 2 + head, inner };
    if (!rows.length) { n.m.w = kerb * 2 + 4; n.m.h = kerb * 2 + head + 4; }
    return n.m;
  }
  const M = measure(root, 0);

  // ---- pass 2, top down: absolute places, the colour of each district, and the dead space ----
  const plates = [], leaves = [], parks = [], byPath = new Map();
  const ox = world.w / 2 - M.w / 2, oy = world.h / 2 - M.h / 2;      // centre the city on the world
  function emit(n, X, Y, depth, hue) {
    const m = n.m, x0 = X + m.kerb, y0 = Y + m.kerb + m.head;
    if (depth > 0) plates.push({ name: n.name, path: n.path, depth, x: X, y: Y, w: m.w, h: m.h, hue });
    const park = (x, y, w, h) => { if (w >= MIN_PARK && h >= MIN_PARK) parks.push({ x, y, w, h, depth: Math.max(1, depth) }); };
    for (const r of m.rows) {
      for (const it of r.items) {
        const ix = x0 + it.x, iy = y0 + r.y;
        if (it.dir) {
          const d = it.dir, dh = depth === 0 ? (hash(d.name) * 47) % 360 : (hue + (((hash(d.path) >>> 4) % 7) - 3) * 9 + 360) % 360;   // each district its own tint, near its parent's
          emit(d, ix, iy, depth + 1, dh);
        } else {
          const f = it.file, fp = it.fp, hue2 = depth === 0 ? (hash(f.name) * 47) % 360 : hue, bx = ix + it.yard, by = iy + it.yard;
          const leaf = { path: f.path, name: f.name, loc: f.loc, complexity: f.complexity ?? 0, x: ix, y: iy, w: it.w, h: it.h, r: { x: bx, y: by, w: fp.w, h: fp.d }, hue: hue2 };
          leaf.mx = bx + fp.w / 2; leaf.my = by + fp.d / 2; leaf.height = buildingHeight(leaf.loc, leaf.complexity); leaves.push(leaf); byPath.set(leaf.path, leaf);
        }
        park(ix, iy + it.h, it.w, r.h - it.h);                          // under a short item
      }
      const road = roadAt(depth + 1, sp), used = r.x - road;
      park(x0 + used + road, y0 + r.y, m.inner - used - road, r.h);   // after the last item in the row
    }
  }
  emit(root, ox, oy, 0, 0);
  return { plates, leaves, byPath, parks, world: { w: M.w, h: M.h, x: ox, y: oy }, k, B };
}
