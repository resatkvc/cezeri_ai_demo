import * as THREE from 'three';

/**
 * The classroom, modelled in metres. The camera looks straight at the back wall with a shifted lens, so the
 * smart board stays an exact rectangle and the app can lay its live drawing over it. See src/features/room/stage.ts.
 */
const VIEW = { left: -2.8, right: 2.8, bottom: -0.55, top: 2.95, eye: 1.55, dist: 5.5 };
export const BOARD = { x0: -0.95, x1: 2.45, y0: 0.85, y1: 2.7625 };

const rand = (() => { let a = 7; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
const canvas = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};
const wood = (base, dark, planks, w = 2048, h = 2048) => canvas(w, h, (g) => {
  const row = h / planks;
  for (let i = 0; i < planks; i++) {
    let x = -rand() * w * 0.4;
    while (x < w) {
      const len = planks === 1 ? w * 2 : w * (0.35 + rand() * 0.3);
      const c = new THREE.Color(base).lerp(new THREE.Color(dark), rand() * 0.45);
      g.fillStyle = `#${c.getHexString()}`;
      g.fillRect(x, i * row, len, row);
      for (let k = 0; k < (planks === 1 ? 90 : 26); k++) {
        g.strokeStyle = `rgba(60,34,12,${0.03 + rand() * 0.07})`;
        g.lineWidth = 0.6 + rand() * 1.6;
        const y = i * row + rand() * row;
        g.beginPath(); g.moveTo(x, y);
        g.bezierCurveTo(x + len * 0.3, y + (rand() - 0.5) * 10, x + len * 0.6, y + (rand() - 0.5) * 10, x + len, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(40,22,8,0.4)';
      g.fillRect(x + len - 2, i * row, 2, row);
      x += len;
    }
    if (planks > 1) { g.fillStyle = 'rgba(40,22,8,0.45)'; g.fillRect(0, i * row, w, 2); }
  }
});
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const put = (geo, m, x, y, z, r = [0, 0, 0]) => { const b = new THREE.Mesh(geo, m); b.position.set(x, y, z); b.rotation.set(...r); b.castShadow = b.receiveShadow = true; return b; };
const lathe = (pts, m, x, y, z, seg = 48) => put(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m, x, y, z);

const gold = M('#D9A441', { metalness: 0.25, roughness: 0.35 });
const oak = (rx, ry) => { const t = wood('#D8B685', '#C79F69', 1, 4096, 512); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return M('#ffffff', { map: t, roughness: 0.55 }); };
const glass = (color, o = 0.35) => M(color, { transparent: true, opacity: o, roughness: 0.08, metalness: 0.1, depthWrite: false });

function books(g, x, y, z, n, colors, h = 0.24) {
  for (let i = 0; i < n; i++) {
    const w = 0.028 + rand() * 0.022;
    const k = h * (0.82 + rand() * 0.2);
    g.add(box(w, k, 0.17, M(colors[Math.floor(rand() * colors.length)], { roughness: 0.6 }), x + w / 2, y + k / 2, z));
    x += w + 0.002;
  }
  return x;
}
function globe(g, x, y, z, r) {
  const map = canvas(1024, 512, (c, w, h) => {
    c.fillStyle = '#3F7FA8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#C9B06F';
    const land = [[0.18, 0.3, 0.1, 0.16], [0.27, 0.62, 0.05, 0.17], [0.5, 0.28, 0.06, 0.09], [0.53, 0.52, 0.06, 0.17], [0.68, 0.3, 0.16, 0.15], [0.82, 0.68, 0.06, 0.07]];
    for (const [a, b, ww, hh] of land) for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse((a + (rand() - 0.5) * ww) * w, (b + (rand() - 0.5) * hh * 1.4) * h, 18 + rand() * 34, 12 + rand() * 26, rand() * 3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.25)'; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo((i * w) / 12, 0); c.lineTo((i * w) / 12, h); c.stroke(); }
  });
  g.add(put(new THREE.SphereGeometry(r, 64, 48), M('#fff', { map, roughness: 0.45 }), x, y + r + 0.07, z, [0.2, 2.1, 0.35]));
  g.add(put(new THREE.TorusGeometry(r * 1.12, 0.008, 12, 64, Math.PI * 1.1), gold, x, y + r + 0.07, z, [0, 0, -1.3]));
  g.add(lathe([[0, 0], [r * 0.7, 0], [r * 0.66, 0.02], [0.02, 0.035], [0.015, 0.075], [0, 0.075]], gold, x, y, z));
}
function plant(g, x, z, s = 1) {
  g.add(lathe([[0, 0], [0.13, 0], [0.17, 0.3], [0.185, 0.3], [0.185, 0.33], [0.15, 0.33], [0.14, 0.28], [0, 0.28]].map(([a, b]) => [a * s, b * s]), M('#F1ECE1', { roughness: 0.5 }), x, 0, z));
  const leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.09, 0.22, 0, 0.5); leaf.quadraticCurveTo(-0.09, 0.22, 0, 0);
  for (let i = 0; i < 26; i++) {
    const geo = new THREE.ShapeGeometry(leaf, 10);
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) p.setZ(k, -(p.getY(k) ** 2) * (0.5 + (i % 4) * 0.35));
    geo.computeVertexNormals();
    const m = put(geo, M(['#3F7A4B', '#4F8F56', '#2F6440'][i % 3], { side: THREE.DoubleSide, roughness: 0.55 }), x, 0.28 * s, z);
    m.scale.setScalar(s * (1 + rand() * 0.75));
    m.rotation.order = 'YXZ';
    m.rotation.set(-0.12 - rand() * 0.6, rand() * 6.28, 0);
    g.add(m);
  }
}

const props = {
  mizan(g, y) {
    const [a, b, c] = [M('#1F6FB2'), M('#E8B240'), M('#A8324A')];
    g.add(put(new THREE.ConeGeometry(0.1, 0.22, 4), b, -0.55, y + 0.11, 0.24, [0, 0.5, 0]));
    g.add(put(new THREE.SphereGeometry(0.085, 48, 32), a, -0.3, y + 0.085, 0.3));
    g.add(box(0.15, 0.15, 0.15, c, -0.05, y + 0.075, 0.24).rotateY(0.5));
    g.add(put(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 48), M('#12866F'), 0.18, y + 0.1, 0.25));
    // a balance, the sign of this teacher
    g.add(lathe([[0, 0], [0.09, 0], [0.08, 0.015], [0.012, 0.03], [0.01, 0.25], [0, 0.25]], gold, 1.05, y, 0.25));
    g.add(box(0.42, 0.012, 0.012, gold, 1.05, y + 0.245, 0.25));
    for (const d of [-0.2, 0.2]) {
      g.add(lathe([[0, 0], [0.05, 0.006], [0.075, 0.025], [0.07, 0.028], [0, 0.01]], gold, 1.05 + d, y + 0.07, 0.25));
      for (const e of [-0.06, 0.06]) { const l = Math.hypot(e, 0.15); g.add(put(new THREE.CylinderGeometry(0.0022, 0.0022, l, 6), gold, 1.05 + d + e / 2, y + 0.17, 0.25, [0, 0, Math.atan2(e, 0.15)])); }
    }
    books(g, 1.55, y, 0.24, 9, ['#0F2E4A', '#C9A35B', '#7C2B3C', '#DAD3C2', '#2C5E86'], 0.22);
    const sq = new THREE.Shape(); sq.moveTo(0, 0); sq.lineTo(0.3, 0); sq.lineTo(0, 0.2); sq.closePath();
    const hole = new THREE.Path(); hole.moveTo(0.04, 0.035); hole.lineTo(0.17, 0.035); hole.lineTo(0.04, 0.12); hole.closePath(); sq.holes.push(hole);
    g.add(put(new THREE.ExtrudeGeometry(sq, { depth: 0.008, bevelEnabled: false }), M('#E8B240'), 0.42, y, 0.16, [-0.12, 0, 0]));
  },
  damla(g, y) {
    const flask = (x, z, s, liquid) => { // the liquid first, the glass over it
      const p = [[0, 0], [0.085, 0], [0.09, 0.012], [0.026, 0.13], [0.024, 0.21], [0.031, 0.215]].map(([a, b]) => [a * s, b * s]);
      g.add(lathe(p, glass('#DDF3F2', 0.4), x, y, z));
      g.add(lathe([[0, 0.006], [0.082, 0.006], [0.082, 0.014], [0.05, 0.078], [0, 0.078]].map(([a, b]) => [a * s, b * s]), M(liquid, { transparent: true, opacity: 0.88, roughness: 0.15 }), x, y, z));
    };
    flask(-0.5, 0.27, 1.05, '#2FA58A'); flask(-0.26, 0.22, 0.85, '#E8B240'); flask(-0.05, 0.3, 0.7, '#C2475C');
    g.add(box(0.36, 0.02, 0.09, oak(1, 1), 0.34, y + 0.01, 0.25)); g.add(box(0.36, 0.014, 0.07, oak(1, 1), 0.34, y + 0.11, 0.25));
    ['#7FB7E6', '#63CDB0', '#F0906F', '#E8B240'].forEach((k, i) => { const x = 0.22 + i * 0.08; g.add(put(new THREE.CylinderGeometry(0.016, 0.016, 0.17, 24), glass('#E8F6F6', 0.4), x, y + 0.105, 0.25)); g.add(put(new THREE.CylinderGeometry(0.0145, 0.0145, 0.075, 24), M(k, { roughness: 0.2 }), x, y + 0.06, 0.25)); });
    // sun, earth and moon
    g.add(lathe([[0, 0], [0.08, 0], [0.07, 0.014], [0.008, 0.024], [0.008, 0.17], [0, 0.17]], gold, 1.1, y, 0.25));
    g.add(put(new THREE.SphereGeometry(0.06, 40, 28), M('#E8B240', { emissive: '#B97A10', emissiveIntensity: 0.4 }), 1.1, y + 0.2, 0.25));
    g.add(box(0.3, 0.007, 0.007, gold, 1.25, y + 0.15, 0.25)); g.add(put(new THREE.SphereGeometry(0.036, 32, 24), M('#2F78B0'), 1.4, y + 0.19, 0.25)); g.add(put(new THREE.SphereGeometry(0.013, 24, 16), M('#D8D4C8'), 1.46, y + 0.215, 0.27));
    books(g, 1.7, y, 0.24, 8, ['#0C5748', '#C9A35B', '#DAD3C2', '#2C5E86'], 0.22);
  },
  divit(g, y) {
    let x = books(g, -0.65, y, 0.24, 12, ['#5E1A31', '#A8324A', '#C9A35B', '#DAD3C2', '#3B2A20'], 0.25);
    g.add(box(0.03, 0.2, 0.15, gold, x + 0.02, y + 0.1, 0.24));
    [['#7C2B3C', 0.26], ['#DAD3C2', 0.24], ['#0F2E4A', 0.21]].forEach(([k, w], i) => g.add(box(w, 0.035, 0.18, M(k), 0.42, y + 0.0175 + i * 0.036, 0.25).rotateY(0.12 * i)));
    g.add(lathe([[0, 0], [0.045, 0], [0.055, 0.03], [0.03, 0.06], [0.034, 0.068], [0, 0.06]], M('#1C2A38', { roughness: 0.25 }), 0.98, y, 0.27));
    const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(0.05, 0.12, 0.012, 0.27); f.quadraticCurveTo(-0.035, 0.14, 0, 0);
    g.add(put(new THREE.ShapeGeometry(f, 20), M('#F4EFE4', { side: THREE.DoubleSide }), 0.985, y + 0.05, 0.27, [0, 0.4, -0.3]));
    books(g, 1.45, y, 0.24, 13, ['#5E1A31', '#C98A12', '#DAD3C2', '#2C5E86', '#7C2B3C'], 0.23);
  },
  echo(g, y) {
    globe(g, -0.42, y, 0.26, 0.105);
    ['#7A5AB5', '#E8B240', '#1F6FB2'].forEach((k, i) => {
      const face = canvas(256, 256, (c) => { c.fillStyle = k; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; c.font = '800 190px Barlow_800ExtraBold, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABC'[i], 128, 140); });
      g.add(box(0.15, 0.15, 0.15, M('#fff', { map: face, roughness: 0.5 }), 0.05 + i * 0.19, y + 0.075, 0.25).rotateY([-0.25, 0.1, 0.3][i]));
    });
    g.add(put(new THREE.TorusGeometry(0.085, 0.011, 16, 48, Math.PI), M('#2B2350', { roughness: 0.4 }), 1.08, y + 0.1, 0.25));
    for (const d of [-0.085, 0.085]) g.add(put(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 32), M('#7A5AB5', { roughness: 0.4 }), 1.08 + d, y + 0.075, 0.25, [0, 0, Math.PI / 2]));
    books(g, 1.5, y, 0.24, 11, ['#3D2D74', '#7A5AB5', '#DAD3C2', '#C9A35B', '#2C5E86'], 0.23);
  },
};

function room(teacher) {
  const g = new THREE.Scene();
  const accent = { mizan: '#1D4A72', damla: '#1B7462', divit: '#7E2B44', echo: '#57449A' }[teacher];
  g.add(put(new THREE.PlaneGeometry(9, 3.4), M('#F3ECDD', { roughness: 0.95 }), 0, 1.7, 0));
  const floorMap = wood('#C79C69', '#A97C4B', 14); floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping; floorMap.repeat.set(1.6, 1.4);
  g.add(put(new THREE.PlaneGeometry(9, 8), M('#ffffff', { map: floorMap, roughness: 0.5 }), 0, 0, 4, [-Math.PI / 2, 0, 0]));
  // panelled wall in the teacher's colour, with a gold line
  g.add(box(9, 0.82, 0.03, M(accent, { roughness: 0.7 }), 0, 0.41, 0.015));
  g.add(box(9, 0.022, 0.05, gold, 0, 0.83, 0.02));
  g.add(box(9, 0.11, 0.045, M('#F3EFE6'), 0, 0.055, 0.03));
  for (let x = -4; x < 4.2; x += 0.62) g.add(box(0.5, 0.52, 0.012, M(accent, { roughness: 0.65 }), x, 0.45, 0.034));
  // window wall on the left
  const wall = M('#E7E0D1', { roughness: 0.95 });
  g.add(box(0.12, 0.8, 8, wall, -2.42, 0.4, 4)); g.add(box(0.12, 0.6, 8, wall, -2.42, 3.1, 4)); g.add(box(0.12, 3.4, 0.55, wall, -2.42, 1.7, 0.27)); g.add(box(0.12, 3.4, 5, wall, -2.42, 1.7, 5.2));
  const frame = M('#FBF9F3', { roughness: 0.4 });
  for (const z of [0.58, 1.6, 2.66]) g.add(box(0.07, 2, 0.06, frame, -2.38, 1.8, z));
  for (const y of [0.84, 1.95, 2.77]) g.add(box(0.07, 0.06, 2.1, frame, -2.38, y, 1.62));
  g.add(box(0.26, 0.04, 2.2, frame, -2.3, 0.82, 1.62));
  const sky = canvas(64, 512, (c) => { const k = c.createLinearGradient(0, 0, 0, 512); k.addColorStop(0, '#BFDDF2'); k.addColorStop(0.6, '#EAF5FB'); k.addColorStop(0.75, '#CFE0BF'); k.addColorStop(1, '#9DBB88'); c.fillStyle = k; c.fillRect(0, 0, 64, 512); });
  const out = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: sky })); out.position.set(-3.4, 1.7, 2); out.rotation.y = Math.PI / 2; g.add(out);
  // smart board
  const bw = BOARD.x1 - BOARD.x0; const bh = BOARD.y1 - BOARD.y0; const bx = (BOARD.x0 + BOARD.x1) / 2; const by = (BOARD.y0 + BOARD.y1) / 2;
  g.add(box(bw + 0.09, bh + 0.09, 0.05, M('#1B2027', { roughness: 0.35, metalness: 0.4 }), bx, by, 0.035));
  g.add(box(bw + 0.105, bh + 0.105, 0.03, M('#B9BEC4', { roughness: 0.3, metalness: 0.8 }), bx, by, 0.03));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ color: '#0F2E4A' })); screen.position.set(bx, by, 0.0605); g.add(screen);
  // low cabinet under the board
  const top = 0.5; const w = 3.2; const wd = oak(2, 0.6);
  g.add(box(w, 0.035, 0.42, wd, 0.85, top, 0.26)); g.add(box(w - 0.04, 0.38, 0.38, wd, 0.85, 0.29, 0.25)); g.add(box(w - 0.1, 0.1, 0.32, M('#2A2622'), 0.85, 0.05, 0.24));
  for (let i = 0; i < 4; i++) { g.add(box(0.765, 0.35, 0.014, oak(0.8, 0.5), -0.335 + i * 0.79, 0.29, 0.446)); g.add(box(0.12, 0.012, 0.014, gold, -0.335 + i * 0.79, 0.42, 0.46)); }
  props[teacher](g, top + 0.018);
  plant(g, 2.68, 0.75, 0.78);
  return g;
}

window.renderRoom = async (teacher, W, H, n) => {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
  r.outputColorSpace = THREE.LinearSRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(); cam.position.set(0, VIEW.eye, VIEW.dist);
  const near = 0.1; const k = near / VIEW.dist; cam.near = near; cam.far = 20;
  cam.projectionMatrix.makePerspective(VIEW.left * k, VIEW.right * k, (VIEW.top - VIEW.eye) * k, (VIEW.bottom - VIEW.eye) * k, near, 20); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateProjectionMatrix = () => {};
  const g = room(teacher);
  const light = new THREE.DirectionalLight('#fff', 1); light.castShadow = true; light.shadow.mapSize.set(2048, 2048); light.shadow.bias = -0.0006; light.shadow.normalBias = 0.012;
  Object.assign(light.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.1, far: 24 }); g.add(light, light.target);
  const bounce = new THREE.AmbientLight('#FFF1DD', 0.62); g.add(bounce);
  // Average many renders, each lit from another direction: soft daylight from the window plus light from the ceiling.
  const opt = { type: THREE.FloatType, samples: 4 };
  const one = new THREE.WebGLRenderTarget(W, H, opt); const sum = [0, 1].map(() => new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType }));
  const quad = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const qs = new THREE.Scene();
  const add = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, w: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D a,b;uniform float w;void main(){gl_FragColor=texture2D(a,v)+texture2D(b,v)*w;}' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add); qs.add(mesh);
  const c = new THREE.Vector3(0, 1.2, 1.5);
  for (let i = 0; i < n; i++) {
    const u = (i * 0.754877666) % 1; const v = (i * 0.569840291) % 1; const kind = i % 5;
    let d;
    if (kind < 2) { d = new THREE.Vector3(-1, 0.42 + u * 0.5, 0.2 + v * 0.85); light.color.set('#FFF0D6'); light.intensity = 2.9; } // window
    else { const a = u * 6.283; const s = Math.sqrt(v) * 0.92; d = new THREE.Vector3(Math.cos(a) * s, Math.sqrt(1 - s * s), Math.abs(Math.sin(a) * s) * 0.9 + 0.35); light.color.set('#F4F6FF'); light.intensity = 2.5; }
    light.position.copy(c).addScaledVector(d.normalize(), 9); light.target.position.copy(c);
    r.setRenderTarget(one); r.render(g, cam);
    add.uniforms.a.value = sum[i % 2].texture; add.uniforms.b.value = one.texture; add.uniforms.w.value = 1 / n; r.setRenderTarget(sum[(i + 1) % 2]); r.render(qs, quad);
  }
  const film = new THREE.ShaderMaterial({ uniforms: { a: { value: sum[n % 2].texture } }, vertexShader: add.vertexShader, fragmentShader: `varying vec2 v;uniform sampler2D a;
    vec3 f(vec3 x){x*=1.42;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14)*1.02,0.,1.);}
    void main(){vec3 c=texture2D(a,v).rgb;vec2 q=v-.5;c*=1.-.28*dot(q,q);c=f(c*.86);gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}` });
  mesh.material = film; r.setRenderTarget(null); r.render(qs, quad);
  document.body.replaceChildren(r.domElement);
};
