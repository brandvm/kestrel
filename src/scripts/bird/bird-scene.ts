import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createPinkSalt, DECOR } from './crystal-material';
import type { BirdFrame } from '../story/timeline';

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');   // absolute: sub-pages (/solutions/) load it too
const MODEL_URL = `${BASE}models/hummingbird.glb`;
const FLAP_URL = `${BASE}models/flap.json`;
const FOV = 30, DIST = 10;
const BOX_FILL = 0.8;               // share of the Figma image box the bird itself fills
// Wing timing follows the reference clip (5 s loop): rest, three beats ~1 s apart, settle.
const FLAP = { loop: 5.0, start: 0.9, firstUp: 1.17, beat: 1.0, beats: 3 };

type Flap = { hingeA: number[]; hingeB: number[]; down: number; up: number };

// Loaded once per page and shared by every bird on it (home has two); geometry is prepared once too.
let modelP: Promise<GLTF> | null = null, flapP: Promise<Flap | null> | null = null;
const loadModel = () => (modelP ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL_URL));
const loadFlap = () => (flapP ??= fetch(FLAP_URL).then((r) => r.json()).catch(() => null));
const prepared = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
const yieldToMain = () => new Promise<void>((resolve) => {
  const sch = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  sch?.yield ? sch.yield().then(resolve) : setTimeout(resolve, 0);
});

type Wing = { pivot: THREE.Object3D; axis: THREE.Vector3; sign: number };

/** The crystal hummingbird, placed on the stage in design pixels. */
export class BirdScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  private holder = new THREE.Group();   // position / scale / turn from the scroll story
  private sway = new THREE.Group();     // idle float
  private wings: Wing[] = [];
  private flap = { down: 0, up: 0 }; // radians, from flap.json (checked clear of the body)
  private naturalSize = 4;
  private state: BirdFrame | null = null;
  private clock = new THREE.Clock();
  private t = 0;
  private running = false;
  private geo: { c: DOMRect; o: DOMRect; em: number } | null = null; // layout, read once per scroll frame
  /** Optional hummingbird flight (Solutions page). 0 = the home page's slow 5 s flap loop. */
  beatsPerSecond = 0;
  tilt = 0;                         // nose-down lean, radians
  private beat = 0;
  private reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** origin: the home window — bird x is from its centre line, y from its top. */
  constructor(private canvas: HTMLCanvasElement, private origin: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.add(new THREE.HemisphereLight(0xfff6f2, 0xf0dcd6, 1.1));
    const key = new THREE.DirectionalLight(0xfff3ea, 2.2); key.position.set(-4, 6, 6); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xffd9d2, 0.8); rim.position.set(5, -2, -4); this.scene.add(rim);
    this.camera.position.set(0, 0, DIST);
    this.holder.add(this.sway);
    this.scene.add(this.holder);
    this.holder.visible = false;
    new ResizeObserver(() => this.resize()).observe(canvas);
  }

  async load() {
    const [gltf, flap] = await Promise.all([loadModel(), loadFlap()]);
    await this.attach(gltf, flap);
    this.holder.visible = true;
  }

  /** Story state, in design px on the card. */
  setState(s: BirdFrame) {
    this.state = s;
    this.measure();
    this.canvas.style.filter = s.b > 0.05 ? `blur(${s.b / 16}em)` : '';
    if (!this.running) this.render();
  }

  start() { if (!this.running) { this.running = true; this.clock.getDelta(); this.loop(); } }
  stop() { this.running = false; }

  private loop = () => {
    if (!this.running) return;
    const dt = this.clock.getDelta();
    if (!this.reduceMotion) { this.t += dt; this.beat += Math.min(dt, 0.1) * this.beatsPerSecond; }
    this.render();
    requestAnimationFrame(this.loop);
  };

  /** Layout is read here (scroll / resize), never in the wing loop, so idle frames cost no layout. */
  private measure() {
    this.geo = { c: this.canvas.getBoundingClientRect(), o: this.origin.getBoundingClientRect(), em: parseFloat(getComputedStyle(this.canvas).fontSize) / 16 };
  }

  private render() {
    const s = this.state;
    if (s) {
      // Map design px (card space) onto the canvas: 1 design px = 1/16 em.
      if (!this.geo) this.measure();
      const { c, o, em } = this.geo!; // em: screen px per design px
      const hD = c.height / em, wD = c.width / em;                          // canvas size in design px
      const ox = (o.left + o.width / 2 - c.left) / em, oy = (o.top - c.top) / em; // window centre-top in canvas
      const k = (2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / hD; // world units per design px
      this.holder.position.set((ox + s.x - wD / 2) * k, (hD / 2 - oy - s.y) * k, 0);
      this.holder.scale.setScalar((s.size * k * BOX_FILL) / this.naturalSize);
      this.holder.rotation.y = s.r;
      this.holder.rotation.z = this.tilt;
    }
    this.sway.position.y = Math.sin(this.t * 0.8) * 0.05;
    this.sway.rotation.y = Math.sin(this.t * 0.35) * 0.1;
    const f = this.beatsPerSecond ? this.hoverAngle() : this.flapAngle(this.t);
    for (const w of this.wings) w.pivot.quaternion.setFromAxisAngle(w.axis, w.sign * f);
    this.renderer.render(this.scene, this.camera);
  }

  /** Continuous beats, kept inside the checked range so wings never cross the body. */
  private hoverAngle() {
    const w = 0.5 - 0.5 * Math.cos(this.beat * Math.PI * 2);
    return this.flap.up + (this.flap.down * 0.85 - this.flap.up) * w;
  }

  /** Wing angle at time t: rest, lift, three beats (quicker downstroke), settle. */
  private flapAngle(time: number) {
    const t = time % FLAP.loop;
    const end = FLAP.firstUp + FLAP.beat * FLAP.beats;
    const smooth = (x: number) => x * x * (3 - 2 * x);
    let env = 0;
    if (t > FLAP.start && t < FLAP.firstUp) env = smooth((t - FLAP.start) / (FLAP.firstUp - FLAP.start));
    else if (t >= FLAP.firstUp && t <= end) env = 1;
    else if (t > end && t < end + 0.3) env = 1 - smooth((t - end) / 0.3);
    if (!env) return 0;
    const ph = ((((t - FLAP.firstUp) / FLAP.beat) % 1) + 1) % 1;
    const w = ph < 0.45 ? 0.5 - 0.5 * Math.cos((ph / 0.45) * Math.PI) : 0.5 + 0.5 * Math.cos(((ph - 0.45) / 0.55) * Math.PI);
    return env * (this.flap.up + (this.flap.down - this.flap.up) * w);
  }

  private resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.measure();
    this.render();
  }

  private async attach(gltf: GLTF, flap: Flap | null) {
    const root = gltf.scene.clone(true);   // geometry is shared between scenes; prepared once (prepared below)
    const hb = root.getObjectByName('Hummingbird') ?? root;
    root.updateMatrixWorld(true);
    const toModel = hb.matrixWorld.clone().invert();
    const crystal = createPinkSalt();
    const meshes: THREE.Mesh[] = [];
    const segment = new Map<THREE.Object3D, string>();
    root.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      meshes.push(o as THREE.Mesh);
      let seg = 'body';
      for (let p: THREE.Object3D | null = o; p; p = p.parent) {
        if (/wingNear/.test(p.name)) { seg = 'wingNear'; break; }
        if (/wingFar/.test(p.name)) { seg = 'wingFar'; break; }
      }
      segment.set(o, seg);
    });

    const v = new THREE.Vector3(), m = new THREE.Matrix4();
    for (const o of meshes) {
      // One mesh per task: preparing ~380k vertices in one go blocked the page for a few hundred ms.
      await yieldToMain();
      const mat = o.material as THREE.Material;
      if (mat.name === 'RoseQuartz') {
        // Quantised positions → float model units, so the vein shader lines up.
        let g = prepared.get(o.geometry);
        if (!g) {
          m.multiplyMatrices(toModel, o.matrixWorld);
          const src = o.geometry.attributes.position, arr = new Float32Array(src.count * 3);
          for (let i = 0; i < src.count; i++) v.fromBufferAttribute(src, i).applyMatrix4(m).toArray(arr, i * 3);
          g = o.geometry.clone();
          g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
          g.computeBoundingBox(); g.computeBoundingSphere();
          prepared.set(o.geometry, g);
        }
        o.geometry = g;
        o.removeFromParent(); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
        o.material = crystal; hb.add(o);
      } else {
        if (!prepared.has(o.geometry)) {
          o.geometry.computeVertexNormals();
          const n = o.geometry.attributes.normal.array as Float32Array; // quantised slivers give NaN normals
          for (let i = 0; i < n.length; i += 3) if (!(Math.abs(n[i]) + Math.abs(n[i + 1]) + Math.abs(n[i + 2]) > 1e-6)) { n[i] = 0; n[i + 1] = 1; n[i + 2] = 0; }
          prepared.set(o.geometry, o.geometry);
        }
        o.material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...(DECOR[mat.name] ?? DECOR.Moss) });
      }
    }

    if (flap) {
      const A = new THREE.Vector3(...flap.hingeA), B = new THREE.Vector3(...flap.hingeB);
      const hinges: Record<string, [THREE.Vector3, THREE.Vector3]> = {
        wingNear: [A, B],
        wingFar: [A.clone().setZ(-A.z), B.clone().setZ(-B.z)],
      };
      root.updateMatrixWorld(true);
      for (const [seg, [a, b]] of Object.entries(hinges)) {
        const pivot = new THREE.Object3D();
        pivot.position.copy(a); hb.add(pivot); pivot.updateMatrixWorld(true);
        for (const o of meshes) if (segment.get(o) === seg) pivot.attach(o);
        this.wings.push({ pivot, axis: b.clone().sub(a).normalize(), sign: seg === 'wingNear' ? 1 : -1 });
      }
      this.flap = { down: flap.down, up: flap.up };
    }

    root.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
    this.naturalSize = Math.max(size.x, size.y);
    this.sway.add(root);
  }
}
