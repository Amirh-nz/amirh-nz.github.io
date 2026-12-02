/* Home hero: rows of hairline waves, drawn like a water-level survey. Pointer and touch send ripples across the surface.
   Look: same density, waves, ripples and 60 fps motion as the first version.
   Performance (no visual change):
   - rows are drawn near to far, so the depth test rejects hidden fill early (far-to-near shaded every pixel ~50 times)
   - the vertex shader skips the wave maths for the floor vertices
   - a safety net lowers the pixel ratio only if frames stay slow for a while */
(() => {
  const hero = document.getElementById('hero'), cv = document.getElementById('water');
  if (!hero || !cv) return;
  if (!window.THREE) { hero.classList.add('no-gl'); return; }

  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr0 = window.devicePixelRatio || 1, small = innerWidth < 700;
  let R;
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { hero.classList.add('no-gl'); return; }

  const bg = new THREE.Color(css('--fog'));
  R.setClearColor(bg, 1);
  const scene = new THREE.Scene();
  const CAM_Y = 2.6, CAM_Z = 7;
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  cam.position.set(0, CAM_Y, CAM_Z);

  /* rows are spaced evenly in view angle so lines keep a steady rhythm on screen */
  const ROWS = small ? 40 : 58, COLS = small ? 150 : 240, HALF_W = 26, FLOOR = -3.0;
  const t0 = 4.5 * Math.PI / 180, t1 = 24.2 * Math.PI / 180;
  const pos = [], bot = [], lineIdx = [], fillIdx = [];
  for (let k = 0; k < ROWS; k++) {                       /* k = 0 is the NEAREST row */
    const r = ROWS - 1 - k, th = t0 + (t1 - t0) * r / (ROWS - 1), z = CAM_Z - CAM_Y / Math.tan(th);
    for (let c = 0; c <= COLS; c++) {
      const x = -HALF_W + 2 * HALF_W * c / COLS;
      pos.push(x, 0, z, x, 0, z); bot.push(0, 1);
      if (c < COLS) {
        const a = (k * (COLS + 1) + c) * 2, b = a + 2;
        lineIdx.push(a, b);
        fillIdx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const P = new THREE.Float32BufferAttribute(pos, 3), B = new THREE.Float32BufferAttribute(bot, 1);
  const lineGeo = new THREE.BufferGeometry(), fillGeo = new THREE.BufferGeometry();
  for (const g of [lineGeo, fillGeo]) { g.setAttribute('position', P); g.setAttribute('bot', B); }
  lineGeo.setIndex(lineIdx); fillGeo.setIndex(fillIdx);

  const rip = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -100, 0));
  const U = {
    uTime: { value: 0 }, uRip: { value: rip },
    uBg: { value: bg }, uInk: { value: new THREE.Color(css('--ink')) }, uTide: { value: new THREE.Color(css('--tide')) }
  };
  const vertexShader = `
    attribute float bot; uniform float uTime; uniform vec4 uRip[6]; varying float vH; varying float vFar;
    float wave(vec2 p){
      float t=uTime;
      float a=sin(p.x*.50+t*.30+sin(p.y*.35)*1.4)*.30;
      a+=sin(p.x*1.15-p.y*.70-t*.45)*.13;
      a+=sin(p.y*1.6+p.x*.30+t*.38)*.06;
      return a;
    }
    float ripples(vec2 p){
      float s=0.;
      for(int i=0;i<6;i++){
        float age=uTime-uRip[i].z;
        if(age>0.&&age<7.){
          float d=distance(p,uRip[i].xy), e=d-age*1.9;
          s+=cos(e*5.5)*exp(-e*e*.81-age*.5)*uRip[i].w;
        }
      }
      return s;
    }
    void main(){
      vec3 p=position;
      float y=${FLOOR.toFixed(1)};
      vH=0.;
      if(bot<.5){
        float k=mix(.5,1.,smoothstep(-1.,-14.,p.z));
        y=(wave(p.xz)+ripples(p.xz))*k;
        vH=y;
      }
      vFar=clamp((1.2-p.z)/27.,0.,1.);
      p.y=y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`;
  const fragmentShader = `
    uniform vec3 uBg,uInk,uTide; varying float vH; varying float vFar;
    void main(){
    #ifdef FILL
      gl_FragColor=vec4(uBg,1.);
    #else
      vec3 col=mix(uTide,uInk,smoothstep(-.3,.45,vH));
      col=mix(col,uBg,smoothstep(.05,1.,vFar)*.88);
      gl_FragColor=vec4(col,1.);
    #endif
    }`;
  const fill = new THREE.Mesh(fillGeo, new THREE.ShaderMaterial({ uniforms: U, vertexShader, fragmentShader, defines: { FILL: '' }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  const lines = new THREE.LineSegments(lineGeo, new THREE.ShaderMaterial({ uniforms: U, vertexShader, fragmentShader }));
  fill.renderOrder = 0; lines.renderOrder = 1;           /* fill first (writes depth), lines after */
  fill.frustumCulled = lines.frustumCulled = false;
  scene.add(fill, lines);

  /* quality levels: 0 = full pixel ratio (max 2x), 1 = up to 1.25x, 2 = 1x; only used if the machine cannot keep up */
  let level = 0;
  const ratio = () => [Math.min(dpr0, 2), Math.min(dpr0, 1.25), 1][level];
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    R.setPixelRatio(ratio());
    R.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    cam.lookAt(0, w / h < 0.9 ? -1.9 : -1.04, -3);      /* tall screens: aim lower so the water sits higher, clear of the text */
  }
  new ResizeObserver(resize).observe(hero); resize();

  /* ripples */
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  let ri = 0, lastRip = 0;
  function ripple(cx, cy, amp) {
    const b = cv.getBoundingClientRect();
    ndc.set((cx - b.left) / b.width * 2 - 1, -((cy - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    if (ray.ray.intersectPlane(plane, hit) && hit.z > -24) { rip[ri].set(hit.x, hit.z, U.uTime.value, amp); ri = (ri + 1) % rip.length; }
  }
  if (!reduce) {
    hero.addEventListener('pointermove', e => { const n = performance.now(); if (n - lastRip > 140) { lastRip = n; ripple(e.clientX, e.clientY, 0.22); } }, { passive: true });
    hero.addEventListener('pointerdown', e => ripple(e.clientX, e.clientY, 0.4), { passive: true });
    setTimeout(() => ripple(innerWidth * 0.62, innerHeight * 0.36, 0.5), 600);   /* one opening ripple */
  }

  /* loop: runs every display frame; paused off screen or when the tab is hidden.
     Safety net: after a warm-up, if the average frame time stays above ~30 ms for 60 frames, drop one quality level. */
  let on = true, last = performance.now(), clock = 0, acc = 0, frames = 0, warm = 0;
  new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(hero);
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!on || document.hidden) { acc = frames = 0; return; }
    if (++warm > 90) { acc += dt * 1000; if (++frames === 60) { if (acc / frames > 30 && level < 2) { level++; resize(); } acc = frames = 0; } }
    clock += dt * (reduce ? 0.25 : 1);
    U.uTime.value = clock;
    R.render(scene, cam);
  })(last);
})();
