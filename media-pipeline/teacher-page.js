import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

/** Films a Microsoft Rocketbox avatar (MIT) with the lens and the light of the classroom, on a transparent background. */
const VIEW = { left: -2.8, right: 2.8, bottom: -0.55, top: 2.95, eye: 1.55, dist: 5.5 };
const FACE = /Eye|Jaw|Lip|Tongue|Mouth|Masseter|Caninus|Cheek|brow|Nose/;
let r; let cam; let scene; let light; let mixer; let mesh; let model; let one; let sum; let post; let size; let view; let actions = {}; let rest;

const camera = (x0, x1, y0, y1) => { // a window of the classroom picture, given in its pixels (1600 x 1000)
  const c = new THREE.PerspectiveCamera(); c.position.set(0, VIEW.eye, VIEW.dist);
  const k = 0.1 / VIEW.dist; const u = (x) => VIEW.left + (x / 1600) * 5.6; const v = (y) => VIEW.top - (y / 1000) * 3.5;
  c.projectionMatrix.makePerspective(u(x0) * k, u(x1) * k, (v(y0) - VIEW.eye) * k, (v(y1) - VIEW.eye) * k, 0.1, 20);
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateProjectionMatrix = () => {};
  return c;
};

const lensOf = (c) => (c.userData.lens ??= c.projectionMatrix.clone());

/** Chooses the window of the classroom picture to film. */
window.look = ([x0, x1, y0, y1], scale) => {
  view = { x0, y0, scale }; size = [Math.round((x1 - x0) * scale), Math.round((y1 - y0) * scale)];
  r.setSize(...size); cam = camera(x0, x1, y0, y1);
  for (const t of [one, ...(sum ?? [])]) t?.dispose();
  const f = { type: THREE.FloatType }; one = new THREE.WebGLRenderTarget(...size, { ...f, samples: 4 }); sum = [0, 1].map(() => new THREE.WebGLRenderTarget(...size, f));
};

window.load = async ({ fbx, tex, clips, stand, crop, scale, tint = {} }) => {
  r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
  r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
  document.body.replaceChildren(r.domElement);
  window.look(crop, scale); scene = new THREE.Scene();
  model = await new FBXLoader().loadAsync(fbx);
  const load = async (n, srgb) => { const t = await new THREE.TextureLoader().loadAsync(`${tex}_${n}.png`); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  model.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const mats = [];
  for (const m of [].concat(mesh.material)) {
    const part = m.name.split('_').pop();
    if (part === 'opacity') mats.push(new THREE.MeshStandardMaterial({ map: await load('opacity_color', true), alphaTest: 0.45, roughness: 0.62, side: THREE.DoubleSide }));
    else mats.push(new THREE.MeshStandardMaterial({ map: await load(`${part}_color`, true), normalMap: await load(`${part}_normal`), roughness: part === 'head' ? 0.52 : 0.8, color: tint[part] ?? (part === 'head' ? '#EFF1FF' : '#ffffff') }));
  }
  mesh.material = mats;
  model.scale.multiplyScalar(0.01); model.position.set(stand.x, 0, stand.z); model.rotation.y += stand.turn ?? 0;
  scene.add(model);
  mixer = new THREE.AnimationMixer(model);
  for (const [name, url] of Object.entries(clips)) {
    const clip = (await new FBXLoader().loadAsync(url)).animations[0];
    clip.tracks = clip.tracks.filter((t) => t.name.endsWith('.quaternion') && !FACE.test(t.name) && !/^Bip01\./.test(t.name));
    const a = mixer.clipAction(clip); a.play(); a.paused = true; a.setEffectiveWeight(0); actions[name] = a;
  }
  light = new THREE.DirectionalLight('#fff', 1); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.0008; light.shadow.normalBias = 0.006;
  Object.assign(light.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.1, far: 12 });
  scene.add(light, light.target, new THREE.AmbientLight('#FFF1DD', 0.75));
  const vertexShader = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); const qs = new THREE.Scene(); qs.add(quad);
  post = {
    quad, qs, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    add: new THREE.ShaderMaterial({ blending: THREE.NoBlending, uniforms: { a: { value: null }, b: { value: null }, w: { value: 1 } }, vertexShader, fragmentShader: 'varying vec2 v;uniform sampler2D a,b;uniform float w;void main(){gl_FragColor=texture2D(a,v)+texture2D(b,v)*w;}' }),
    film: new THREE.ShaderMaterial({ blending: THREE.NoBlending, uniforms: { a: { value: null } }, vertexShader, fragmentShader: `varying vec2 v;uniform sampler2D a;
      vec3 f(vec3 x){x*=1.42;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14)*1.02,0.,1.);}
      void main(){vec4 s=texture2D(a,v);vec3 c=f(s.rgb/max(s.a,.0001)*.86);gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),min(1.,s.a));}` }),
  };
  mixer.update(0); model.updateMatrixWorld(true);
  const b = new THREE.Box3(); const p = new THREE.Vector3(); const q = mesh.geometry.attributes.position;
  for (let i = 0; i < q.count; i += 7) { mesh.getVertexPosition(i, p); b.expandByPoint(p.applyMatrix4(mesh.matrixWorld)); }
  return { min: b.min.toArray(), max: b.max.toArray(), clips: Object.fromEntries(Object.entries(actions).map(([k, a]) => [k, a.getClip().duration])) };
};

/** pose: [[clip, time, weight], …]; face: { morphName: weight } */
window.frame = ({ pose, face = {}, look = [0, 0], passes = 24, head = [0, 0, 0] }) => {
  for (const a of Object.values(actions)) a.setEffectiveWeight(0);
  for (const [name, t, w] of pose) { actions[name].time = t; actions[name].setEffectiveWeight(w); }
  mixer.update(0);
  const bone = (n) => model.getObjectByName(n);
  const h = bone('Bip01_Head'); if (h) { h.rotation.x += head[0]; h.rotation.y += head[1]; h.rotation.z += head[2]; }
  const dict = mesh.morphTargetDictionary; mesh.morphTargetInfluences.fill(0);
  for (const [k, w] of Object.entries(face)) { const i = dict[`blendShape1.${k}`]; if (i === undefined) throw new Error(k); mesh.morphTargetInfluences[i] = w; }
  model.updateMatrixWorld(true);
  const lens = lensOf(cam);
  const c = new THREE.Vector3(model.position.x, 0.95, model.position.z);
  for (let i = 0; i < passes; i++) {
    const u = (i * 0.754877666) % 1; const v = (i * 0.569840291) % 1; const kind = i % 5; let d;
    if (kind < 2) { d = new THREE.Vector3(-1, 0.42 + u * 0.5, 0.2 + v * 0.85); light.color.set('#FFF0D6'); light.intensity = 2.6; }
    else if (kind === 4) { d = new THREE.Vector3(0.15 + u * 0.5, 0.12 + v * 0.25, 1); light.color.set('#FFF8F0'); light.intensity = 2.1; } // soft light on the face
    else { const a = u * 6.283; const s = Math.sqrt(v) * 0.92; d = new THREE.Vector3(Math.cos(a) * s, Math.sqrt(1 - s * s), Math.abs(Math.sin(a) * s) * 0.9 + 0.45); light.color.set('#F4F6FF'); light.intensity = 2.4; }
    light.position.copy(c).addScaledVector(d.normalize(), 6); light.target.position.copy(c);
    // a slightly shifted lens for every pass smooths hair and edges
    cam.projectionMatrix.copy(lens); cam.projectionMatrix.elements[8] += ((i * 0.618) % 1 - 0.5) * 2 / size[0]; cam.projectionMatrix.elements[9] += ((i * 0.382) % 1 - 0.5) * 2 / size[1];
    r.setRenderTarget(one); r.clear(); r.render(scene, cam);
    if (i === 0) { r.setRenderTarget(sum[0]); r.clear(); }
    post.quad.material = post.add; Object.assign(post.add.uniforms.a, { value: sum[i % 2].texture }); post.add.uniforms.b.value = one.texture; post.add.uniforms.w.value = 1 / passes;
    r.setRenderTarget(sum[(i + 1) % 2]); r.render(post.qs, post.cam);
  }
  post.quad.material = post.film; post.film.uniforms.a.value = sum[passes % 2].texture; r.setRenderTarget(null); r.render(post.qs, post.cam);
  return r.domElement.toDataURL('image/png').slice(22);
};

window.shadow = () => {
  // soft contact shadow on the floor, away from the window
  const o = document.createElement('canvas'); [o.width, o.height] = size; const g = o.getContext('2d');
  const near = VIEW.dist / (VIEW.dist - model.position.z); const at = (x, y) => [((x * near - VIEW.left) / 5.6 * 1600 - view.x0) * view.scale, ((VIEW.top - VIEW.eye + VIEW.eye * near - y) / 3.5 * 1000 - view.y0) * view.scale];
  for (const [dx, rx, ry, a] of [[0.12, 0.62, 0.15, 0.3], [0.02, 0.33, 0.07, 0.42]]) {
    const [x, y] = at(model.position.x + dx, 0); const k = near / 5.6 * 1600 * view.scale;
    g.save(); g.translate(x, y - 6 * view.scale); g.scale(rx * k, ry * k); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, `rgba(38,22,10,${a})`); q.addColorStop(0.5, `rgba(38,22,10,${a * 0.55})`); q.addColorStop(1, 'rgba(38,22,10,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  }
  return o.toDataURL('image/png').slice(22);
};
