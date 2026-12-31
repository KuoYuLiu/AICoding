import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { CompanionAction } from "@/lib/companion/celebrate";
import type { CompanionStage, SpeciesId } from "@/lib/companion/species";
import { buildCompanion, glowOf } from "./model";

/** Loaded only when a companion is on the screen in 3D: three.js is not part of any page's own code. */

export interface CompanionScene {
  play: (action: CompanionAction) => void;
  /** Turns the model by this many radians (dragging, arrow keys). */
  turn: (radians: number) => void;
  /** Draws one frame at a fixed time, for the still pictures. */
  still: (time: number) => void;
  start: () => void;
  stop: () => void;
  dispose: () => void;
}

/** Enough for these movements, and half the work of 60 on a student's laptop. */
const FRAME_MS = 1000 / 30;
const SPARKS = 90;

/** How many sparks a celebration throws; older companions throw more. */
const SPARK_SHARE: Partial<Record<CompanionAction, number>> = { encourage: 0.12, "celebrate-1": 0.55, "celebrate-2": 0.55, "celebrate-special": 1 };

/** Throws when the browser has no WebGL; the caller then keeps the still picture. */
export function createCompanionScene(canvas: HTMLCanvasElement, options: { species: SpeciesId; stage: CompanionStage; onFirstFrame?: () => void }): CompanionScene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  generator.dispose();
  room.dispose();
  const key = new THREE.DirectionalLight("#fff3e2", 2.1);
  key.position.set(2.2, 3.5, 3.2);
  const rim = new THREE.DirectionalLight(glowOf(options.species), 1.5);
  rim.position.set(-2.5, 2.2, -2.5);
  scene.add(key, rim);

  const model = buildCompanion(options.species, options.stage);
  const holder = new THREE.Group();
  holder.add(model.root);
  scene.add(holder);
  // A soft shadow, so the companion stands on something.
  const ground = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 p; void main() { p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 p; void main() { gl_FragColor = vec4(0.05, 0.06, 0.12, 0.3 * smoothstep(1.0, 0.1, length(p))); }",
  }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.002;
  scene.add(ground);

  // The whole model fits at every stage, including wings, tails and the halo.
  const box = new THREE.Box3().setFromObject(model.root);
  const size = box.getSize(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  const middle = (Math.min(0, box.min.y) + box.max.y) / 2;

  const sparkPlaces = new Float32Array(SPARKS * 3);
  const sparkColors = new Float32Array(SPARKS * 3);
  const velocity = Array.from({ length: SPARKS }, () => new THREE.Vector3());
  const colors = [glowOf(options.species), "#ffd45e", "#ff7f9f", "#ffffff"].map((value) => new THREE.Color(value));
  for (let i = 0; i < SPARKS; i += 1) colors[i % colors.length].toArray(sparkColors, i * 3);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPlaces, 3));
  sparkGeometry.setAttribute("color", new THREE.BufferAttribute(sparkColors, 3));
  const sparkMaterial = new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, depthWrite: false });
  const sparks = new THREE.Points(sparkGeometry, sparkMaterial);
  sparks.visible = false;
  sparks.frustumCulled = false;
  scene.add(sparks);
  let sparkCount = 0;

  let action: CompanionAction = "idle";
  let time = 0;
  let actionStart = 0;
  let turned = 0;
  let zoom = 1;
  let last = 0;
  let frame = 0;
  let running = false;
  let first = true;
  let width = 0;
  let height = 0;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0 || (w === width && h === height)) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Room above for the jumps.
    const half = Math.max(size.y * 0.56 + 0.12, (Math.max(size.x, size.z * 0.8) * 0.54) / camera.aspect);
    const distance = half / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + size.z * 0.25;
    camera.position.set(0, middle + distance * 0.13, distance);
    camera.lookAt(0, middle + 0.04, 0);
    camera.updateProjectionMatrix();
  }

  function moveSparks(since: number) {
    if (sparkCount === 0) return;
    if (since > 2.4) {
      sparkCount = 0;
      sparks.visible = false;
      return;
    }
    for (let i = 0; i < sparkCount; i += 1) {
      const v = velocity[i];
      sparkPlaces[i * 3] = v.x * since;
      sparkPlaces[i * 3 + 1] = middle + v.y * since - 1.1 * since * since;
      sparkPlaces[i * 3 + 2] = v.z * since;
    }
    sparkGeometry.attributes.position.needsUpdate = true;
    sparkMaterial.opacity = Math.max(0, 1 - since / 2.4);
  }

  function draw() {
    resize();
    if (width === 0) return;
    const since = time - actionStart;
    model.pose(action, time, since);
    holder.rotation.y = 0.32 + turned;
    // A step back while it jumps, so the head stays in the picture.
    zoom += ((action.startsWith("celebrate") ? 0.8 : 1) - zoom) * 0.25;
    holder.scale.setScalar(zoom);
    moveSparks(since);
    renderer.render(scene, camera);
    if (first) {
      first = false;
      options.onFirstFrame?.();
    }
  }

  function loop(now: number) {
    if (!running) return;
    frame = requestAnimationFrame(loop);
    const elapsed = now - last;
    if (elapsed < FRAME_MS - 2) return;
    // A pause (hidden tab) does not make the movement jump.
    time += Math.min(elapsed, 250) / 1000;
    last = now;
    draw();
  }

  return {
    play(next) {
      action = next;
      actionStart = time;
      const amount = SPARK_SHARE[next] ?? 0;
      sparkCount = Math.round(SPARKS * amount * (0.55 + options.stage * 0.1125));
      sparks.visible = sparkCount > 0;
      sparkGeometry.setDrawRange(0, sparkCount);
      for (let i = 0; i < sparkCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.35 + Math.random() * 0.75;
        velocity[i].set(Math.cos(angle) * speed, 0.9 + Math.random() * 1.3, Math.sin(angle) * speed);
      }
      if (!running && !first) draw();
    },
    turn(radians) {
      turned += radians;
      if (!running) draw();
    },
    still(at) {
      time = at;
      draw();
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points)) return;
        object.geometry.dispose();
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) (material as THREE.Material).dispose();
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
