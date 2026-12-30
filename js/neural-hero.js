// Keep WebGL context creation, geometry sampling and rendering off the UI thread.
export async function start(button) {
  const canvas = button.querySelector('canvas');
  const report = ready => button.classList.toggle('ready', ready);
  let send;
  if (window.Worker && canvas.transferControlToOffscreen && window.WebGL2RenderingContext) {
    const worker = new Worker(new URL('./neural-worker.js', import.meta.url), {type:'module'});
    worker.onmessage = e => report(e.data.ready);
    worker.onerror = () => { report(false); worker.terminate(); };
    const surface = canvas.transferControlToOffscreen();
    worker.postMessage({type:'init',canvas:surface},[surface]);
    send = message => worker.postMessage(message);
  } else {
    if (!window.WebGL2RenderingContext) return;
    const {mount} = await import('./neural-network.js');
    send = mount(canvas,report);
  }
  const hero = button.closest('.hero');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const options = {passive:true,signal:controller.signal};
  let visible = false;
  function visibility() {
    send({type:'visibility',visible:visible && !document.hidden,still:reduced.matches});
  }
  function scroll() {
    if (visible && !reduced.matches) send({type:'scroll',depth:Math.min(1,Math.max(0,scrollY / hero.offsetHeight))});
  }
  function size() {
    send({type:'size',w:button.clientWidth,h:button.clientHeight,dpr:Math.min(devicePixelRatio,1.5),viewport:innerWidth,
      origin:performance.timeOrigin});
  }
  function theme() {
    send({type:'theme',light:document.documentElement.dataset.theme==='light'});
  }
  function locate(e,type) {
    const r = button.getBoundingClientRect();
    const keyboard = type==='trigger' && e.detail===0;
    send({type,x:keyboard ? 0 : (e.clientX-r.left)*2/r.width-1,y:keyboard ? 0 : 1-(e.clientY-r.top)*2/r.height});
  }
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
    scroll();
  });
  const resize = new ResizeObserver(size);
  const themes = new MutationObserver(theme);
  view.observe(hero);
  resize.observe(button);
  themes.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  button.addEventListener('pointermove', e => {
    if (e.pointerType!=='touch' && !reduced.matches) locate(e,'move');
  },options);
  button.addEventListener('pointerleave', () => send({type:'leave'}),options);
  button.addEventListener('click', e => locate(e,'trigger'),options);
  document.addEventListener('visibilitychange',visibility,options);
  reduced.addEventListener('change',visibility,options);
  window.addEventListener('scroll',scroll,options);
  window.addEventListener('resize',size,options);
  window.addEventListener('pagehide', e => {
    if (e.persisted) return;
    controller.abort();
    view.disconnect();
    resize.disconnect();
    themes.disconnect();
    send({type:'dispose'});
  },options);
  theme();
  visibility();
  // The initial observer callbacks supply the layout after the first paint.
}
