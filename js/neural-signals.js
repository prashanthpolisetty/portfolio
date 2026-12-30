import { randomSource } from './neural-geometry.js';

// Runners choose a new neighbouring edge only when they reach a junction.
export function createSignals({points, neighbors}) {
  const rand = randomSource(407);
  const heat = new Float32Array(points.length);
  const distance = new Float32Array(points.length);
  const queue = new Uint16Array(points.length);
  const runners = Array.from({length: 7}, (_, k) => {
    const a = Math.floor((k + .5) * points.length / 7);
    return {a, b: neighbors[a][0], t: rand(), speed: 2 + rand()*2, x:0, y:0, z:0};
  });
  function step(dt) {
    const decay = Math.exp(-4 * dt);
    for (let i = 0; i < heat.length; i++) heat[i] *= decay;
    for (const s of runners) {
      s.t += dt * s.speed;
      if (s.t >= 1) {
        const choices = neighbors[s.b];
        let next = choices[Math.floor(rand() * choices.length)];
        if (next === s.a) next = choices[(choices.indexOf(next)+1) % choices.length];
        s.a = s.b;
        s.b = next;
        s.t -= 1;
        s.speed = 2.1 + rand()*2.2;
      }
      heat[s.b] = Math.max(heat[s.b], s.t ** 3);
      const a = points[s.a], b = points[s.b];
      s.x = a.x + (b.x-a.x)*s.t;
      s.y = a.y + (b.y-a.y)*s.t;
      s.z = a.z + (b.z-a.z)*s.t;
    }
  }

  // Travel time is measured in graph hops, including the path around the hole.
  function activate(source) {
    distance.fill(-1);
    distance[source] = 0;
    queue[0] = source;
    let end = 1, max = 1;
    for (let head = 0; head < end; head++) {
      const i = queue[head];
      for (const j of neighbors[i]) {
        if (distance[j] >= 0) continue;
        max = distance[j] = distance[i] + 1;
        queue[end++] = j;
      }
    }
    for (let i = 0; i < end; i++) distance[i] /= max;
  }
  return {step, activate, heat, distance, runners};
}
