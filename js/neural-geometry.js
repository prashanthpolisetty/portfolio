// The face is one unit tall. Sweep two contours around a D-shaped bowl,
// then fill the volume between their front and back rims.
export function nodeCount(width) {
  return width <= 540 ? 220 : width <= 1024 ? 380 : 660;
}

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const stem = .185, center = .383, outer = .313, inner = .151;
function inside(x, y) {
  if (x < 0 || y < 0 || y > 1) return false;
  if (x <= stem) return true;
  const r = Math.hypot(Math.max(0, x - center), y - outer);
  return r >= inner && r <= outer;
}

export function makeNetwork(count) {
  const rand = randomSource(791);
  const points = [], links = [], neighbors = [];
  const spacing = Math.cbrt(.061 / count);
  const cells = new Map();
  const cell = (x, y, z) => Math.floor(x / spacing) + 64 * Math.floor(y / spacing) + 4096 * Math.floor(z / spacing);
  function nearby(x, y, z, range, visit) {
    const index = cell(x, y, z);
    for (let a = -range; a <= range; a++)
      for (let b = -range; b <= range; b++)
        for (let c = -range; c <= range; c++) {
          const ids = cells.get(index + a + 64*b + 4096*c);
          if (!ids) continue;
          for (const i of ids) {
            const p = points[i];
            visit(i, (x-p.x)**2 + (y-p.y)**2 + (z-p.z)**2);
          }
        }
  }
  function add(x, y, z, rim) {
    const key = cell(x, y, z);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(points.length);
    const size = spacing * (.074 + .145 * rand()**2 + (rim ? .026 : 0));
    points.push({x, y, z, size, tone: rand()});
    neighbors.push([]);
    return points.length - 1;
  }
  function connect(i, j) {
    if (neighbors[i].includes(j)) return;
    neighbors[i].push(j);
    neighbors[j].push(i);
    links.push(i, j);
  }

  for (const side of [1, -1]) {
    for (const hole of [false, true]) {
      const r = hole ? inner : outer;
      const left = hole ? stem : 0;
      const rim = [];
      function segment(length, at) {
        const n = Math.max(1, Math.round(length / (spacing * 1.02)));
        for (let i = 0; i < n; i++) {
          const [x,y] = at(i / n);
          const jitter = () => (rand() - .5) * spacing * .19;
          rim.push(add(x + jitter(), y + jitter(), side * .071 + jitter(), true));
        }
      }
      segment(center-left, t => [left + (center-left)*t, outer-r]);
      segment(Math.PI*r, t => [center+r*Math.sin(t*Math.PI), outer-r*Math.cos(t*Math.PI)]);
      segment(center-stem, t => [center - (center-stem)*t, outer+r]);
      if (hole) {
        segment(2*r, t => [stem, outer+r-2*r*t]);
      } else {
        segment(1-2*r, t => [stem, 2*r + t*(1-2*r)]);
        segment(stem, t => [stem*(1-t), 1]);
        segment(1, t => [0, 1-t]);
      }
      rim.forEach((id, i) => connect(id, rim[(i+1) % rim.length]));
    }
  }

  // Best-candidate sampling prevents clumps without flattening the depth.
  while (points.length < count) {
    let best, separation = -1;
    for (let trial = 0; trial < 8; trial++) {
      let x, y;
      do { x = rand() * (center + outer); y = rand(); } while (!inside(x,y));
      const z = (rand()-.5) * .156;
      let closest = spacing ** 2;
      nearby(x,y,z,1,(_,d) => { if (d < closest) closest = d; });
      if (closest > separation) { separation = closest; best = [x,y,z]; }
    }
    add(...best, false);
  }
  points.forEach(({x,y,z}, i) => {
    const candidates = [];
    nearby(x,y,z,2,(j,d) => {
      if (i === j || d > 3.95*spacing**2) return;
      const b = points[j];
      if (!inside((x+b.x)/2,(y+b.y)/2) && Math.abs(x-b.x) > spacing) return;
      candidates.push({j,d});
    });
    candidates.sort((a,b) => a.d - b.d);
    for (const {j} of candidates.slice(0, 7)) connect(i,j);
  });
  for (const p of points) {
    p.x -= .348;
    p.y = .5 - p.y;
  }
  return {points, links, neighbors};
}
