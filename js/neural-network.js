import * as THREE from './vendor/three.module.min.js';
import {nodeCount} from './neural-geometry.js';
import {createModel} from './neural-model.js';

export function mount(canvas, report) {
  // The translucent edges and nodes are drawn in order, with no depth writes.
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true, depth:false, powerPreference:'low-power'});
  if (!context) return () => {};
  let ready = false, still = false, mobile = false, depth = 0;
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26.8,1,.1,8);
  camera.position.z = 2.45;
  const pointer = new THREE.Vector2(3,3);
  const mouse = new THREE.Vector2(3,3);
  const uniforms = {
    lightMode: {value:0}, clock:{value:0}, assembly:{value:0}, assembled:{value:0},
    mouse:{value:mouse}, aspect:{value:new THREE.Vector2(1,1)}, wave:{value:2}
  };
  let model, frame = 0, last = 0, elapsed = 0, birth, pulse = -2;
  let visible = true, lost = false, over = false, scroll = 0, yaw = 0, pitch = 0;
  let width = 0, height = 0, ratio = 0;
  const clamp = THREE.MathUtils.clamp;
  const smooth = THREE.MathUtils.smoothstep;
  function request() {
    if (!frame && visible && !lost) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (!visible || lost || !model) return;
    if (mobile && !still && last && now-last < 30) return request();
    const dt = last ? Math.min(.08,(now-last)/1000) : 0;
    last = now;
    elapsed += dt;
    const age = still ? 2 : (now-birth)/1000;
    const idle = still ? 0 : smooth(age,.75,1.5);
    const blend = still ? 1 : 1-Math.exp(-dt*6);
    const react = !still && over;
    mouse.lerp(react ? pointer : away,blend);
    yaw += ((react ? pointer.x*.46 + .095 : 0)-yaw)*blend;
    pitch += ((react ? -pointer.y*.25 : 0)-pitch)*blend;
    scroll += ((still ? 0 : depth)-scroll)*blend;
    uniforms.clock.value = elapsed;
    uniforms.assembly.value = clamp((age-.08)/.9,0,1);
    uniforms.assembled.value = smooth(age,.91,1.36);
    uniforms.wave.value = pulse < 0 ? 2 : (now-pulse)*.00102-.13;
    const group = model.root;
    group.rotation.set(-.072+pitch,clamp(-.103+idle*.099*Math.sin(elapsed*.43-1.4)+yaw,-.40,.40),0);
    group.position.y = idle*Math.sin(elapsed*1.19)*8*1.16/height;
    group.position.z = -.29*scroll;
    group.scale.setScalar(1+idle*.009*Math.sin(elapsed*1.6));
    model.update(still ? 0 : dt);
    renderer.render(scene,camera);
    if (!ready) { ready = true; report(true); }
    if (!still) request();
  }
  const away = new THREE.Vector2(3,3);
  function refresh({w,h,dpr,viewport,origin}) {
    mobile = viewport <= 540;
    if (!w || !h) return;
    // Keep the intro in sync with the page even on a cold worker start.
    // A slow connection should leave the complete fallback P in place until ready.
    birth ??= origin - performance.timeOrigin + 140;
    if (width!==w || height!==h || dpr!==ratio) {
      width = w; height = h; ratio = dpr;
      renderer.setDrawingBufferSize(w,h,dpr);
      camera.aspect = w/h;
      camera.fov = 2*Math.atan(Math.max(1.165,.816/camera.aspect)/4.9)*180/Math.PI;
      camera.updateProjectionMatrix();
      uniforms.aspect.value.set(camera.aspect,1);
    }
    const count = nodeCount(viewport);
    if (model?.count !== count) {
      if (model) {scene.remove(model.root); model.dispose();}
      model = createModel(count,uniforms);
      pulse = -2;
      scene.add(model.root);
    }
    request();
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    request();
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    lost = true;
    ready = false;
    report(false);
    sync();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    request();
  });

  return function update(message) {
    switch (message.type) {
      case 'size': refresh(message); break;
      case 'theme': uniforms.lightMode.value = Number(message.light); request(); break;
      case 'scroll': depth = message.depth; break;
      case 'visibility': visible = message.visible; still = message.still; sync(); break;
      case 'move':
        pointer.set(clamp(message.x,-1.5,1.5),clamp(message.y,-1.3,1.3));
        if (!over) mouse.copy(pointer);
        over = true;
        break;
      case 'leave': over = false; break;
      case 'trigger':
        if (lost || !model || still) break;
        model.trigger(camera,message.x,message.y);
        pulse = performance.now();
        request();
        break;
      case 'dispose':
        cancelAnimationFrame(frame);
        model?.dispose();
        renderer.dispose();
        break;
    }
  };
}
