// The ground of the city, as plain boxes: a road bed under everything, a lawn on every piece of dead space the layout hands back, and
// trees on the lawns. Pure: layout in, boxes out (x, y the centre on the ground, z the bottom, w and d the sides, h the height), so
// the layering can be tested without a browser. Nothing here is a building: it is never picked and never casts a shadow.
//
// Layers (nothing may share a plane; see CLAUDE.md): the road bed is 0.12 thick, a district is 0.25 per level, and a lawn stands
// LAWN_UP (0.4) above the district it lies in, so every top face is at least 0.13 from any other it could overlap.
import { hash } from './layout.js';

export const ROAD_H = 0.12, LAWN_UP = 0.4, TREE_CAP = 9000;
export const plateHeight = (depth) => 0.25 * depth;

/** The boxes the scene draws for a layout. `trees` carry the three random numbers (0 to 1) that vary their size and colour. */
export function groundOf(L) {
  const W = L.world;
  const roadbed = { x: W.x + W.w / 2, y: W.y + W.h / 2, w: W.w + 60, d: W.h + 60, z: 0, h: ROAD_H };
  // `plaza` is dead space too small for a tree: it is paved, not grass, because a bare green slab reads as the green scaffold of a new file
  const lawns = L.parks.map((q) => ({ x: q.x + q.w / 2, y: q.y + q.h / 2, w: q.w, d: q.h, z: 0, h: plateHeight(q.depth) + LAWN_UP, depth: q.depth, key: `${q.x | 0},${q.y | 0}`, plaza: false }));
  const area = L.parks.reduce((a, q) => a + q.w * q.h, 0);
  // a jittered grid on every lawn; the spacing follows the size of a typical building and widens so a huge city never has more than TREE_CAP
  const spacing = Math.max(L.B * 1.1, 4, Math.sqrt(area / TREE_CAP)), trees = [];
  for (const [qi, q] of L.parks.entries()) {
    const nx = Math.floor(q.w / spacing), ny = Math.floor(q.h / spacing);
    lawns[qi].plaza = nx * ny === 0;
    const top = plateHeight(q.depth) + LAWN_UP, offx = (q.w - nx * spacing) / 2, offy = (q.h - ny * spacing) / 2;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const h0 = hash(`${q.x | 0},${q.y | 0},${i},${j}`), r1 = (h0 % 1000) / 1000, r2 = ((h0 >>> 10) % 1000) / 1000, r3 = ((h0 >>> 20) % 1000) / 1000;
      const height = L.B * (0.55 + 0.6 * r3), tw = height * 0.12;
      trees.push({ x: q.x + offx + (i + 0.5 + (r1 - 0.5) * 0.5) * spacing, y: q.y + offy + (j + 0.5 + (r2 - 0.5) * 0.5) * spacing, z: top, height, tw, r1, r2, r3 });
    }
  }
  return { roadbed, lawns, trees, spacing };
}
