import * as THREE from './vendor/three.module.min.js';
import {makeNetwork, randomSource} from './neural-geometry.js';
import {createSignals} from './neural-signals.js';

// These shaders work directly in display RGB so the palette matches the CSS.
const common = `
  uniform float lightMode, wave, assembled;
  uniform vec2 mouse, aspect;
  attribute float heat, travel;
  varying float vHeat, vDistance, vHover, vDepth;
  void measure(vec4 clip) {
    vDistance = travel;
    vHeat = heat;
    vHover = 1.0 - smoothstep(.025, .37, length((clip.xy / clip.w - mouse) * aspect));
    vDepth = smoothstep(2.27, 2.64, clip.w);
  }
`;
const palette = `
  uniform float lightMode, wave, assembled;
  varying float vHeat, vDistance, vHover, vDepth;
  vec3 red() { return mix(vec3(239.,68.,68.),vec3(220.,38.,38.),lightMode)/255.; }
  vec3 signalColor() { return mix(vec3(255.,82.,82.),vec3(255.,59.,48.),lightMode)/255.; }
  float pulse() { return 1. - smoothstep(.01,.135,abs(wave - vDistance)); }
`;

// Camera-facing disks with analytic sphere normals give each instance a
// softly lit surface without tessellating hundreds of tiny spheres.
const nodeVertex = common + `
  attribute vec4 seed;
  uniform float assembly, clock;
  varying vec2 disk;
  varying float tone;
  void main() {
    tone = seed.w;
    disk = position.xy * 2.;
    vec3 center = instanceMatrix[3].xyz;
    float size = instanceMatrix[0].x;
    if (tone < -1.) {
      center.xy += vec2(sin(clock*.41+seed.x), cos(clock*.36+seed.y))*.032;
    } else if (tone >= 0.) {
      float progress = smoothstep(0., 1., assembly*1.24 - .24*tone);
      center = mix(seed.xyz, center, progress);
      size *= mix(.34,1.,progress);
    }
    vec4 view = modelViewMatrix * vec4(center,1.);
    measure(projectionMatrix * view);
    view.xy += position.xy * size * (1. + .24*vHover + .25*vHeat);
    gl_Position = projectionMatrix * view;
  }
`;
const nodeFragment = palette + `
  varying vec2 disk;
  varying float tone;
  void main() {
    float r = dot(disk,disk);
    if (r > 1.) discard;
    float edge = 1.-smoothstep(.78,1.,r);
    if (tone < -1.) {
      gl_FragColor = vec4(mix(vec3(.96),vec3(.12),lightMode), edge*.44*assembled);
      return;
    }
    if (tone < 0.) {
      gl_FragColor = vec4(signalColor()+.38*(1.-smoothstep(0.,.25,r)),
        assembled * (.16*edge + .84*(1.-smoothstep(.18,.38,r))));
      return;
    }
    vec3 normal = vec3(disk,sqrt(1.-r));
    vec3 key = normalize(vec3(-.55,.72,.88));
    vec3 primary = mix(vec3(228.,228.,231.), vec3(24.,24.,27.), lightMode)/255.;
    vec3 secondary = mix(vec3(161.,161.,170.),vec3(52.,52.,58.),lightMode)/255.;
    float flash = max(vHeat,pulse());
    vec3 base = mix(primary,secondary,step(.65,tone));
    base = mix(base,red(),max(flash, step(.963,tone)*.92));
    float diffuse = max(0.,dot(normal,key));
    float shine = pow(max(0.,dot(normal,normalize(key+vec3(0.,0.,1.)))),14.);
    vec3 color = base * (.54+.53*diffuse) + .37*shine + .08*pow(r,3.);
    color += (.14*vHover + .04*flash);
    gl_FragColor = vec4(color,edge*(1.-.36*vDepth));
  }
`;
const lineVertex = common + `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    measure(gl_Position);
  }
`;
const lineFragment = palette + `
  void main() {
    float activeEdge = max(max(vHeat*.85,vHover),pulse());
    vec3 base = mix(vec3(1.),vec3(30.,20.,25.)/255.,lightMode);
    float alpha = mix(mix(.22,.30,lightMode),.55,activeEdge);
    gl_FragColor = vec4(mix(base,red(),activeEdge),alpha * assembled * (1.2-.62*vDepth));
  }
`;

export function createModel(count, uniforms) {
  const network = makeNetwork(count);
  const {points,links} = network;
  const {heat,distance,runners,step,activate} = createSignals(network);
  const rand = randomSource(228);
  const root = new THREE.Group();
  const coords = new Float32Array(count*3);
  const dust = Math.round(count*.085);
  const total = count+dust+runners.length;
  const seeds = new Float32Array(total*4);
  const matrix = new THREE.Matrix4();
  const material = (vertexShader,fragmentShader) => new THREE.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,depthTest:false
  });
  const wire = new THREE.BufferGeometry();
  wire.setAttribute('position',new THREE.BufferAttribute(coords,3));
  wire.setIndex(links);
  const lines = new THREE.LineSegments(wire,material(lineVertex,lineFragment));
  const quads = new THREE.PlaneGeometry();
  const nodes = new THREE.InstancedMesh(quads,material(nodeVertex,nodeFragment),total);
  quads.setAttribute('seed',new THREE.InstancedBufferAttribute(seeds,4));
  const warmth = new Float32Array(total), arrival = new Float32Array(total);
  for (const [name,data] of [['heat',warmth],['travel',arrival]]) {
    quads.setAttribute(name,new THREE.InstancedBufferAttribute(data,1));
    wire.setAttribute(name,new THREE.BufferAttribute(data,1));
  }
  nodes.frustumCulled = false;
  nodes.renderOrder = 1;
  root.add(lines,nodes);
  function place(i,p,width) {
    matrix.makeScale(width,width,width).setPosition(p.x,p.y,p.z);
    nodes.setMatrixAt(i,matrix);
  }
  points.forEach((p,i) => {
    coords.set([p.x,p.y,p.z],i*3);
    seeds.set([(rand()-.5)*.5,(rand()-.5)*.6,(rand()-.5)*.55,p.tone],i*4);
    place(i,p,p.size*2);
  });
  for (let i=count; i<count+dust; i++) {
    seeds.set([rand()*6.28,rand()*6.28,0,-2],i*4);
    place(i,{x:rand()-.5,y:rand()*1.08-.54,z:rand()*.4-.2},.002+rand()*.005);
  }
  const signalStart = count+dust;
  runners.forEach((_,i) => {seeds[(signalStart+i)*4+3] = -1;});
  nodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  function update(dt) {
    step(dt);
    warmth.set(heat);
    quads.attributes.heat.needsUpdate = wire.attributes.heat.needsUpdate = true;
    for (let i=0; i<runners.length; i++) place(signalStart+i,runners[i],.024);
    nodes.instanceMatrix.addUpdateRange(signalStart*16,runners.length*16);
    nodes.instanceMatrix.needsUpdate = true;
  }

  const projected = new THREE.Vector3();
  function trigger(camera,x,y) {
    let source = 0, closest = Infinity;
    points.forEach((p,i) => {
      projected.copy(p).applyMatrix4(root.matrixWorld).project(camera);
      const d = (projected.x-x)**2 + (projected.y-y)**2;
      if (d < closest) {source = i; closest = d;}
    });
    activate(source);
    arrival.set(distance);
    quads.attributes.travel.needsUpdate = wire.attributes.travel.needsUpdate = true;
  }
  function dispose() {
    nodes.dispose();
    wire.dispose();
    quads.dispose();
    lines.material.dispose();
    nodes.material.dispose();
  }
  return {root,update,trigger,dispose,count};
}
