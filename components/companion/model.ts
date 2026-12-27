import * as THREE from "three";
import type { CompanionAction } from "@/lib/companion/celebrate";
import type { CompanionStage, SpeciesId } from "@/lib/companion/species";

/**
 * Placeholder companions built from simple shapes, until the real models are made. Everything outside this
 * file only knows CompanionModel, so a loaded GLB can take a placeholder's place one species at a time.
 */
export interface CompanionModel {
  root: THREE.Group;
  /** Moves the model. `time`: seconds since the scene began; `since`: seconds since this action began. */
  pose: (action: CompanionAction, time: number, since: number) => void;
}

interface Palette {
  fur: string;
  dark: string;
  light: string;
  metal: string;
  glow: string;
}

const PALETTES: Record<SpeciesId, Palette> = {
  "star-fox": { fur: "#5b62c9", dark: "#2b2f73", light: "#f4efe6", metal: "#b9c0e8", glow: "#5fe6ff" },
  "cloud-dragon": { fur: "#2fa39a", dark: "#14635f", light: "#e8fbf2", metal: "#d9c27a", glow: "#8cf5d2" },
  "forge-bear": { fur: "#4a4650", dark: "#2a272f", light: "#d9b48a", metal: "#a9adb8", glow: "#ffa53d" },
};

type Point = [number, number, number];

function paint(color: string, options: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02, ...options });
}
const metal = (color: string) => paint(color, { roughness: 0.28, metalness: 0.75 });
/** Lit from inside. The base colour is darkened, so the glow keeps its hue instead of washing out to white. */
const glowing = (color: string, strength = 1.6) => paint(`#${new THREE.Color(color).multiplyScalar(0.35).getHexString()}`, { emissive: color, emissiveIntensity: 0.35 + strength * 0.32, roughness: 0.6 });

function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, position: Point = [0, 0, 0], scale: Point | number = 1, rotation: Point = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (typeof scale === "number") mesh.scale.setScalar(scale);
  else mesh.scale.set(...scale);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
  return mesh;
}

function group(parent: THREE.Object3D, position: Point = [0, 0, 0]) {
  const result = new THREE.Group();
  result.position.set(...position);
  parent.add(result);
  return result;
}

const ball = () => new THREE.SphereGeometry(1, 40, 28);

interface Rig {
  root: THREE.Group;
  /** Jumps and turns; the ground effects stay on root. */
  mover: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  arms: [THREE.Group, THREE.Group];
  legs: [THREE.Group, THREE.Group];
  eyes: THREE.Object3D[];
  /** Closed, smiling eyes: shown instead of `eyes` while celebrating. */
  happyEyes: THREE.Object3D[];
  tails: THREE.Group[];
  /** Slowly turning extras: rings, orbiting rocks. */
  spinners: { object: THREE.Object3D; speed: number }[];
  wings: THREE.Group[];
}

/** An upright, big-headed body; older stages are taller with a smaller head. */
function body(palette: Palette, stage: CompanionStage, build: { width: number }): Rig {
  const root = new THREE.Group();
  const mover = group(root);
  const grown = stage - 1;
  const legLength = 0.26 + grown * 0.06;
  const fur = paint(palette.fur);
  const light = paint(palette.light);
  const dark = paint(palette.dark);

  const torso = group(mover, [0, legLength + 0.32, 0]);
  add(torso, ball(), fur, [0, 0.06, 0], [0.4 * build.width, 0.46 + grown * 0.03, 0.34 * build.width]);
  add(torso, ball(), light, [0, 0.03, 0.09], [0.3 * build.width, 0.37 + grown * 0.02, 0.28 * build.width]);

  const legs = [-1, 1].map((side) => {
    const leg = group(mover, [side * 0.19 * build.width, legLength + 0.1, 0]);
    add(leg, new THREE.CapsuleGeometry(0.135 * build.width, legLength, 8, 20), fur, [0, -legLength / 2, 0]);
    add(leg, ball(), dark, [0, -legLength - 0.02, 0.06], [0.16 * build.width, 0.09, 0.22]);
    return leg;
  }) as [THREE.Group, THREE.Group];

  const arms = [-1, 1].map((side) => {
    const arm = group(torso, [side * 0.36 * build.width, 0.28, 0]);
    add(arm, new THREE.CapsuleGeometry(0.095 * build.width, 0.24 + grown * 0.03, 8, 18), fur, [side * 0.03, -0.17, 0]);
    add(arm, ball(), dark, [side * 0.03, -0.35 - grown * 0.02, 0.01], 0.12 * build.width);
    return arm;
  }) as [THREE.Group, THREE.Group];

  const head = group(torso, [0, 0.5 + grown * 0.02, 0.02]);
  head.scale.setScalar(1.12 - grown * 0.07);
  add(head, ball(), fur, [0, 0.36, 0], [0.5, 0.45, 0.45]);
  const eyes: THREE.Object3D[] = [];
  const happyEyes: THREE.Object3D[] = [];
  for (const side of [-1, 1]) {
    const eye = group(head, [side * 0.2, 0.37, 0.385]);
    add(eye, ball(), paint("#15131c", { roughness: 0.12 }), [0, 0, 0], [0.078, 0.098, 0.05]);
    add(eye, ball(), glowing(palette.glow, 0.5), [0, -0.03, 0.032], [0.045, 0.04, 0.022]);
    add(eye, ball(), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [0.024, 0.036, 0.045], 0.022);
    eye.rotation.y = side * 0.3;
    eyes.push(eye);
    const happy = add(head, new THREE.TorusGeometry(0.07, 0.02, 10, 24, Math.PI), palette === PALETTES["forge-bear"] ? glowing(palette.glow, 1.2) : paint("#15131c"), [side * 0.2, 0.35, 0.412], 1, [-0.1, side * 0.35, 0]);
    happy.visible = false;
    happyEyes.push(happy);
    add(head, ball(), paint("#f39a92", { transparent: true, opacity: 0.55 }), [side * 0.31, 0.22, 0.33], [0.065, 0.035, 0.03], [0, side * 0.7, 0]);
  }
  root.scale.setScalar(0.86 + grown * 0.055);
  return { root, mover, torso, head, arms, legs, eyes, happyEyes, tails: [], spinners: [], wings: [] };
}

function smile(head: THREE.Group, position: Point, color: string) {
  add(head, new THREE.TorusGeometry(0.05, 0.011, 8, 20, Math.PI), paint(color), position, 1, [0.15, 0, Math.PI]);
}

/** A tail that swells and then tapers, along +Y from its root. */
function tailShape(length: number, width: number) {
  const profile = Array.from({ length: 20 }, (_, i) => {
    const t = i / 19;
    return new THREE.Vector2(Math.max(0.001, width * Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - t * 0.25) + 0.03 * (1 - t)), t * length);
  });
  return new THREE.LatheGeometry(profile, 24);
}

function starFox(stage: CompanionStage): Rig {
  const palette = PALETTES["star-fox"];
  const rig = body(palette, stage, { width: 0.92 });
  const { head, torso } = rig;
  const light = paint(palette.light);
  // Cheeks, snout and nose.
  add(head, ball(), light, [0, 0.21, 0.24], [0.34, 0.2, 0.22]);
  add(head, new THREE.ConeGeometry(0.14, 0.24, 24), light, [0, 0.23, 0.5], [1, 1, 0.8], [Math.PI / 2, 0, 0]);
  add(head, ball(), paint("#1a1626", { roughness: 0.2 }), [0, 0.26, 0.61], [0.042, 0.034, 0.034]);
  smile(head, [0, 0.16, 0.5], "#4a3b52");
  for (const side of [-1, 1]) {
    const ear = group(head, [side * 0.29, 0.68, 0]);
    ear.rotation.z = -side * 0.28;
    add(ear, new THREE.ConeGeometry(0.17, 0.46, 24), paint(palette.fur), [0, 0.1, 0], [1, 1, 0.55]);
    add(ear, new THREE.ConeGeometry(0.105, 0.3, 24), light, [0, 0.07, 0.05], [1, 1, 0.5]);
    add(ear, new THREE.ConeGeometry(0.075, 0.17, 24), paint(palette.dark), [0, 0.25, 0], [1.02, 1, 0.62]);
  }
  // The glowing chip on the chest.
  const chip = group(torso, [0, 0.17, 0.345]);
  chip.rotation.x = -0.25;
  add(chip, new THREE.BoxGeometry(0.15, 0.15, 0.04), metal(palette.metal), [0, 0, 0], 1, [0, 0, Math.PI / 4]);
  add(chip, new THREE.BoxGeometry(0.085, 0.085, 0.05), glowing(palette.glow, 2), [0, 0, 0.006], 1, [0, 0, Math.PI / 4]);
  if (stage >= 3) {
    // A short cape collar with a star clasp.
    add(torso, new THREE.TorusGeometry(0.27, 0.065, 14, 36), paint(palette.dark), [0, 0.38, 0], [1, 0.95, 1], [Math.PI / 2, 0, 0]);
    add(head, new THREE.OctahedronGeometry(0.06), glowing(palette.glow, 2), [0, 0.69, 0.35], [0.8, 1.4, 0.5]);
  }
  const count = [1, 1, 3, 9, 9][stage];
  const length = [0, 1.0, 1.15, 1.42, 1.62][stage];
  for (let i = 0; i < count; i += 1) {
    const spread = count === 1 ? 0.95 : (i / (count - 1) - 0.5) * (count === 3 ? 2.1 : 3.0);
    const tail = group(torso, [0, -0.17, -0.2]);
    tail.rotation.set(-0.42 - (i % 2) * 0.16, 0, spread, "ZXY");
    tail.userData.base = tail.rotation.clone();
    const mythic = stage === 4;
    const width = count === 9 ? 0.15 : 0.19;
    add(tail, tailShape(length, width), mythic ? paint(new THREE.Color().setHSL(0.62 + i * 0.024, 0.62, 0.5).getStyle(), { emissive: new THREE.Color().setHSL(0.62 + i * 0.024, 0.85, 0.3), emissiveIntensity: 0.55 }) : paint(palette.fur));
    add(tail, ball(), mythic ? glowing(palette.glow, 1.2) : light, [0, length * 0.84, 0], [width * 0.63, length * 0.17, width * 0.63]);
    if (stage >= 2) for (const at of [0.34, 0.52]) add(tail, new THREE.TorusGeometry(width * (at < 0.4 ? 1.0 : 0.96), 0.011, 8, 28), glowing(palette.glow, 1.8), [0, length * at, 0], 1, [Math.PI / 2, 0, 0]);
    rig.tails.push(tail);
  }
  if (stage === 4) {
    const halo = group(head, [0, 1.12, -0.05]);
    halo.rotation.x = 0.32;
    const ring = group(halo);
    add(ring, new THREE.TorusGeometry(0.4, 0.018, 10, 64), glowing("#ffe9a8", 1.6), [0, 0, 0], 1, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      add(ring, new THREE.OctahedronGeometry(i % 2 ? 0.045 : 0.07), glowing(i % 2 ? palette.glow : "#ffe9a8", 2), [Math.cos(angle) * 0.4, 0, Math.sin(angle) * 0.4]);
    }
    rig.spinners.push({ object: ring, speed: 0.7 });
  }
  return rig;
}

function cloud(parent: THREE.Object3D, position: Point, size: number, material: THREE.Material) {
  const puff = group(parent, position);
  for (const [x, y, z, r] of [[0, 0, 0, 0.5], [-0.45, -0.06, 0.03, 0.36], [0.45, -0.05, 0, 0.38], [-0.2, 0.22, 0, 0.34], [0.23, 0.2, 0.05, 0.3], [0, -0.05, 0.28, 0.34]] as const) add(puff, ball(), material, [x, y, z], r);
  puff.scale.setScalar(size);
  return puff;
}

function wing(side: number, palette: Palette): THREE.Group {
  const outline = new THREE.Shape();
  outline.moveTo(0, 0);
  outline.quadraticCurveTo(0.45, 0.62, 1.15, 0.72);
  outline.quadraticCurveTo(0.98, 0.42, 1.02, 0.14);
  outline.quadraticCurveTo(0.78, 0.18, 0.72, -0.1);
  outline.quadraticCurveTo(0.5, 0.02, 0.38, -0.26);
  outline.quadraticCurveTo(0.2, -0.1, 0, -0.18);
  const result = new THREE.Group();
  const skin = paint("#7fd6c8", { emissive: palette.fur, emissiveIntensity: 0.25, side: THREE.DoubleSide });
  add(result, new THREE.ExtrudeGeometry(outline, { depth: 0.025, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 16 }), skin);
  const bone = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0.02), new THREE.Vector3(0.45, 0.64, 0.02), new THREE.Vector3(1.17, 0.74, 0.02));
  add(result, new THREE.TubeGeometry(bone, 24, 0.035, 10), metal(palette.metal));
  result.scale.x = side;
  return result;
}

function cloudDragon(stage: CompanionStage): Rig {
  const palette = PALETTES["cloud-dragon"];
  const rig = body(palette, stage, { width: 0.98 });
  const { head, torso } = rig;
  const light = paint(palette.light);
  const horn = metal(palette.metal);
  add(head, ball(), light, [0, 0.2, 0.32], [0.27, 0.165, 0.2]);
  for (const side of [-1, 1]) {
    add(head, ball(), paint(palette.dark), [side * 0.08, 0.27, 0.5], [0.022, 0.016, 0.016]);
    // Antlers: longer and branched with age.
    const size = 0.62 + stage * 0.17;
    const antler = group(head, [side * 0.2, 0.72, -0.02]);
    antler.rotation.set(-0.35, 0, -side * 0.42);
    antler.scale.setScalar(size);
    add(antler, new THREE.CylinderGeometry(0.022, 0.05, 0.42, 14), horn, [0, 0.17, 0]);
    add(antler, ball(), horn, [0, 0.38, 0], 0.025);
    if (stage >= 2) add(antler, new THREE.ConeGeometry(0.033, 0.24, 12), horn, [side * 0.08, 0.24, 0], 1, [0, 0, -side * 0.85]);
    if (stage >= 3) add(antler, new THREE.ConeGeometry(0.028, 0.2, 12), horn, [-side * 0.055, 0.33, 0], 1, [0, 0, side * 0.7]);
    // Fins for ears.
    const fin = group(head, [side * 0.47, 0.42, -0.04]);
    fin.rotation.z = -side * 1.05;
    add(fin, new THREE.ConeGeometry(0.11, 0.34, 20), paint(palette.dark), [0, 0.12, 0], [1, 1, 0.35]);
    add(fin, new THREE.ConeGeometry(0.066, 0.23, 20), glowing(palette.glow, 0.5), [0, 0.1, 0.03], [1, 1, 0.3]);
    const whisker = new THREE.CatmullRomCurve3([new THREE.Vector3(side * 0.2, 0.21, 0.46), new THREE.Vector3(side * 0.42, 0.13, 0.5), new THREE.Vector3(side * 0.56, 0.24, 0.42), new THREE.Vector3(side * 0.68, 0.2, 0.34)]);
    add(head, new THREE.TubeGeometry(whisker, 24, 0.012, 8), horn);
  }
  smile(head, [0, 0.14, 0.495], "#1d4f4b");
  // A ridge from the brow down the back.
  for (let i = 0; i < 4; i += 1) add(head, new THREE.ConeGeometry(0.06, 0.17, 14), paint(palette.dark), [0, 0.8 - i * 0.11, -0.16 - i * 0.105], [0.6, 1, 1], [-0.7 - i * 0.35, 0, 0]);
  const tail = group(torso, [0, -0.2, -0.22]);
  tail.rotation.set(-1.0, 0, 0.35);
  tail.userData.base = tail.rotation.clone();
  add(tail, new THREE.ConeGeometry(0.16, 0.85, 24), paint(palette.fur), [0, 0.38, 0]);
  add(tail, new THREE.ConeGeometry(0.13, 0.26, 4), glowing(palette.glow, 0.8), [0, 0.84, 0], [1, 1, 0.3]);
  rig.tails.push(tail);
  // Belly plates.
  for (let i = 0; i < 4; i += 1) add(torso, new THREE.TorusGeometry(0.17 - i * 0.012, 0.012, 8, 24, Math.PI * 0.8), paint("#a9d8c4"), [0, 0.19 - i * 0.11, 0.27 + Math.sin((i + 1) * 0.75) * 0.045], [1, 0.35, 1], [0, 0, Math.PI * 1.1]);

  const white = paint("#ffffff", { roughness: 0.95, emissive: "#cfeeff", emissiveIntensity: 0.18 });
  if (stage === 1) {
    // The little one hugs a cloud.
    cloud(torso, [0, 0.0, 0.42], 0.33, paint("#cfe4ff", { roughness: 0.95, emissive: "#9cc4ff", emissiveIntensity: 0.12 }));
    rig.arms.forEach((arm) => (arm.userData.hug = true));
  }
  if (stage >= 2) {
    for (const side of [-1, 1]) cloud(torso, [side * 0.4, 0.33, -0.02], 0.2 + stage * 0.012, white);
    add(torso, new THREE.OctahedronGeometry(0.075), glowing(palette.glow, 1.8), [0, 0.34, 0.33], [1, 1.35, 0.6]);
  }
  if (stage >= 3) {
    // Ribbons of light like the arrows of a flowchart, with nodes on them.
    for (const [index, tilt] of [0.28, -0.34].entries()) {
      const orbit = group(torso, [0, -0.02 + index * 0.16, 0]);
      orbit.rotation.set(tilt, 0, tilt * 0.7);
      const ring = group(orbit);
      add(ring, new THREE.TorusGeometry(0.72 + index * 0.1, 0.014, 8, 80, Math.PI * 1.7), glowing(palette.glow, 1.6), [0, 0, 0], 1, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i += 1) {
        const angle = (i / 4) * Math.PI * 1.7;
        const at: Point = [Math.cos(angle) * (0.72 + index * 0.1), 0, Math.sin(angle) * (0.72 + index * 0.1)];
        add(ring, i % 2 ? new THREE.OctahedronGeometry(0.07) : new THREE.BoxGeometry(0.1, 0.07, 0.07), glowing(i % 2 ? "#ffe39a" : palette.glow, 1.1), at, 1, [0, -angle, 0]);
      }
      rig.spinners.push({ object: ring, speed: index ? -0.5 : 0.6 });
    }
  }
  if (stage === 4) {
    for (const side of [-1, 1]) {
      const wings = group(torso, [side * 0.14, 0.24, -0.27]);
      wings.add(wing(side, palette));
      wings.userData.side = side;
      rig.wings.push(wings);
    }
    const storm = paint("#6f7fa8", { roughness: 0.95, emissive: "#3c4a86", emissiveIntensity: 0.35 });
    for (const [x, z, size] of [[0, 0.05, 0.62], [-0.48, -0.05, 0.42], [0.5, -0.08, 0.44]] as const) cloud(rig.mover, [x, -0.13, z], size, storm);
    for (const side of [-1, 1]) {
      const bolt = group(rig.mover, [side * 0.62, -0.2, 0.22]);
      add(bolt, new THREE.BoxGeometry(0.05, 0.2, 0.03), glowing("#ffe36b", 2.2), [0, 0, 0], 1, [0, 0, 0.45]);
      add(bolt, new THREE.BoxGeometry(0.05, 0.2, 0.03), glowing("#ffe36b", 2.2), [-0.02, -0.14, 0], 1, [0, 0, -0.35]);
    }
    rig.mover.position.y = 0.28;
  }
  return rig;
}

function forgeBear(stage: CompanionStage): Rig {
  const palette = PALETTES["forge-bear"];
  const rig = body(palette, stage, { width: 1.12 });
  const { head, torso, arms } = rig;
  const steel = metal(palette.metal);
  const light = paint(palette.light);
  const leather = paint("#8a5a33", { roughness: 0.8 });
  add(head, ball(), light, [0, 0.22, 0.34], [0.21, 0.155, 0.16]);
  add(head, ball(), paint("#1c181d", { roughness: 0.2 }), [0, 0.29, 0.485], [0.064, 0.045, 0.036]);
  smile(head, [0, 0.185, 0.49], "#5a3b28");
  for (const side of [-1, 1]) {
    add(head, ball(), paint(palette.fur), [side * 0.36, 0.7, -0.02], [0.15, 0.15, 0.09]);
    add(head, ball(), light, [side * 0.36, 0.695, 0.045], [0.088, 0.088, 0.045]);
  }
  // Goggles pushed up on the forehead.
  const goggles = group(head, [0, 0.61, 0.32]);
  goggles.rotation.x = -0.6;
  add(head, new THREE.TorusGeometry(0.46, 0.03, 10, 48), leather, [0, 0.55, -0.01], [1.02, 0.95, 1], [Math.PI / 2 + 0.22, 0, 0]);
  for (const side of [-1, 1]) {
    add(goggles, new THREE.TorusGeometry(0.105, 0.032, 12, 32), stage >= 3 ? metal("#d79a3e") : steel, [side * 0.13, 0, 0.03]);
    add(goggles, ball(), paint(palette.glow, { emissive: palette.glow, emissiveIntensity: 0.55, roughness: 0.08 }), [side * 0.13, 0, 0.025], [0.092, 0.092, 0.035]);
  }
  add(goggles, new THREE.BoxGeometry(0.07, 0.03, 0.04), steel, [0, 0, 0.035]);

  if (stage >= 2) {
    // Tool belt and one mechanical sleeve.
    add(torso, new THREE.TorusGeometry(0.405, 0.05, 12, 48), leather, [0, -0.17, 0], [1.04, 0.92, 1.3], [Math.PI / 2, 0, 0]);
    add(torso, new THREE.BoxGeometry(0.13, 0.12, 0.05), metal("#d79a3e"), [0, -0.17, 0.4]);
    for (const side of [-1, 1]) add(torso, new THREE.BoxGeometry(0.15, 0.17, 0.1), leather, [side * 0.3, -0.22, 0.28], 1, [0, side * 0.75, 0]);
    add(torso, new THREE.CylinderGeometry(0.018, 0.018, 0.2, 10), steel, [0.32, -0.09, 0.3]);
  }
  const sleeves = stage >= 3 ? arms : stage === 2 ? [arms[1]] : [];
  for (const arm of sleeves) {
    const x = arm === arms[0] ? -0.03 : 0.03;
    add(arm, new THREE.CylinderGeometry(0.14, 0.15, 0.2, 20), steel, [x, -0.23, 0]);
    for (const y of [-0.14, -0.32]) add(arm, new THREE.TorusGeometry(0.146, 0.018, 8, 28), glowing(palette.glow, 1.3), [x, y, 0], 1, [Math.PI / 2, 0, 0]);
  }
  if (stage >= 3) {
    // Workshop armour: chest plate, shoulders and a hammer.
    const plate = stage === 4 ? paint("#6d675f", { roughness: 0.9 }) : steel;
    add(torso, new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), plate, [0, 0.09, 0.02], [0.475, 0.36, 0.41]);
    add(torso, new THREE.CylinderGeometry(0.125, 0.125, 0.06, 28), metal("#d79a3e"), [0, 0.18, 0.385], 1, [Math.PI / 2 - 0.3, 0, 0]);
    add(torso, ball(), glowing(palette.glow, 2), [0, 0.185, 0.405], [0.09, 0.09, 0.05]);
    for (const side of [-1, 1]) add(torso, new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), plate, [side * 0.46, 0.25, 0], [0.21, 0.19, 0.22], [0, 0, -side * 0.55]);
    const hammer = group(arms[0], [-0.04, -0.37, 0.06]);
    hammer.rotation.x = 1.25;
    add(hammer, new THREE.CylinderGeometry(0.03, 0.03, 0.72, 14), leather, [0, 0.16, 0]);
    add(hammer, new THREE.BoxGeometry(0.36, 0.2, 0.2), plate, [0, 0.55, 0]);
    for (const side of [-1, 1]) add(hammer, new THREE.BoxGeometry(0.03, 0.215, 0.215), glowing(palette.glow, 1.4), [side * 0.13, 0.55, 0]);
  }
  if (stage === 4) {
    const rock = paint("#7b7468", { roughness: 0.95, flatShading: true });
    const moss = paint("#6f8f5a", { roughness: 1, flatShading: true });
    for (const side of [-1, 1]) {
      add(torso, new THREE.DodecahedronGeometry(0.21), rock, [side * 0.52, 0.37, -0.03], [1.15, 0.9, 1], [0.3, side * 0.5, 0.2]);
      add(torso, new THREE.DodecahedronGeometry(0.12), moss, [side * 0.55, 0.53, -0.05], [1.2, 0.6, 1.1], [0.5, side, 0]);
      add(torso, new THREE.ConeGeometry(0.13, 0.5, 6), rock, [side * 0.27, 0.5, -0.36], 1, [-0.45, 0, -side * 0.35]);
      for (const y of [0.04, -0.1]) add(torso, new THREE.BoxGeometry(0.17, 0.022, 0.03), glowing("#ff6a2a", 2.2), [side * 0.22, y, 0.375 + y * 0.1], 1, [0, side * 0.5, side * (y > 0 ? 0.5 : -0.4)]);
    }
    add(torso, new THREE.ConeGeometry(0.17, 0.72, 6), rock, [0, 0.5, -0.42], 1, [-0.35, 0, 0]);
    add(torso, ball(), glowing("#ff7a2e", 2.6), [0, 0.185, 0.43], [0.115, 0.115, 0.06]);
    const orbit = group(rig.mover, [0, 0.5, 0]);
    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * Math.PI * 2;
      add(orbit, new THREE.DodecahedronGeometry(0.06 + (i % 2) * 0.03), i % 2 ? rock : glowing("#ff7a2e", 1.6), [Math.cos(angle) * 0.98, Math.sin(i * 2.1) * 0.22, Math.sin(angle) * 0.98], 1, [i, i * 2, 0]);
    }
    rig.spinners.push({ object: orbit, speed: 0.45 });
  }
  const tail = group(torso, [0, -0.2, -0.36]);
  tail.userData.base = tail.rotation.clone();
  add(tail, ball(), paint(palette.fur), [0, 0, 0], 0.11);
  rig.tails.push(tail);
  return rig;
}

function egg(species: SpeciesId): CompanionModel {
  const palette = PALETTES[species];
  const root = new THREE.Group();
  const shell = group(root);
  const profile = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 39) * Math.PI;
    return new THREE.Vector2(Math.max(0.0001, Math.sin(angle) * (0.62 + 0.1 * Math.cos(angle))), 0.82 - Math.cos(angle) * 0.82);
  });
  const radiusAt = (y: number) => {
    const angle = Math.acos(1 - y / 0.82);
    return Math.sin(angle) * (0.62 + 0.1 * Math.cos(angle));
  };
  add(shell, new THREE.LatheGeometry(profile, 56), paint(palette.light, { roughness: 0.35, side: THREE.DoubleSide }));
  for (const y of [0.52, 1.02]) add(shell, new THREE.TorusGeometry(radiusAt(y), 0.022, 10, 64), glowing(palette.glow, 1.3), [0, y, 0], 1, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const radius = radiusAt(0.77) - 0.012;
    add(shell, new THREE.OctahedronGeometry(0.12), paint(palette.fur, { roughness: 0.4 }), [Math.sin(angle) * radius, 0.77, Math.cos(angle) * radius], [0.8, 1.15, 0.3], [0, angle, 0]);
  }
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const radius = radiusAt(1.3) - 0.01;
    add(shell, ball(), paint(palette.fur, { roughness: 0.4 }), [Math.sin(angle) * radius, 1.3, Math.cos(angle) * radius], [0.06, 0.06, 0.03], [0, angle, 0]);
  }
  return {
    root,
    pose: (action, time, since) => {
      const lively = action.startsWith("celebrate") || action === "encourage";
      // Rocks now and then, more when something good happened.
      const swell = lively ? 1 : Math.max(0, Math.sin(time * 0.9)) ** 6;
      shell.rotation.z = Math.sin(time * (lively ? 13 : 9)) * 0.1 * swell;
      shell.position.y = lively ? Math.abs(Math.sin(since * 6)) * 0.14 : 0;
    },
  };
}

const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/** Each action is worked out from the rest pose every frame, so switching never leaves a limb behind. */
function poser(rig: Rig): CompanionModel["pose"] {
  const lift = rig.mover.position.y;
  const torsoY = rig.torso.position.y;
  const hugs = rig.arms.map((arm) => Boolean(arm.userData.hug));
  return (action, time, since) => {
    const ease = smooth(since / 0.3);
    const breathe = Math.sin(time * 2);
    let jump = 0;
    let turn = 0;
    let lean = 0;
    let sway = 0;
    let headTilt = Math.sin(time * 0.7) * 0.03;
    let headNod = breathe * 0.012;
    // Per arm: raise (forward/up, radians) and spread (sideways).
    const raise = [0, 0];
    const spread = [0.16 + breathe * 0.02, 0.16 + breathe * 0.02];
    const step = [0, 0];
    let tailEnergy = 1;

    switch (action) {
      case "listen":
        headTilt += 0.17 * ease;
        lean = 0.08 * ease;
        spread[1] += 0.06 * ease;
        break;
      case "think":
        raise[1] = 1.95 * ease;
        spread[1] = -0.42 * ease;
        headTilt -= 0.13 * ease;
        headNod -= 0.07 * ease + Math.sin(time * 1.6) * 0.025;
        break;
      case "encourage": {
        const pump = Math.sin(Math.min(1, since / 1) * Math.PI * 3);
        raise[1] = (1.9 + pump * 0.45) * ease;
        headNod += Math.max(0, Math.sin(since * 9)) * 0.16;
        tailEnergy = 1.8;
        break;
      }
      case "celebrate-1": {
        // Jumps with both arms up, then a turn.
        jump = Math.abs(Math.sin(since * 5.2)) * 0.3;
        turn = smooth((since - 1.1) / 0.9) * Math.PI * 2;
        spread[0] = spread[1] = (2.6 + Math.sin(since * 14) * 0.16) * ease;
        step[0] = step[1] = jump * -0.9;
        tailEnergy = 3;
        break;
      }
      case "celebrate-2": {
        // A side-to-side dance.
        sway = Math.sin(since * 6.2) * 0.2 * ease;
        jump = Math.abs(Math.sin(since * 6.2)) * 0.09;
        spread[0] = (1.35 + Math.sin(since * 6.2) * 1.05) * ease;
        spread[1] = (1.35 - Math.sin(since * 6.2) * 1.05) * ease;
        step[0] = Math.max(0, Math.sin(since * 6.2)) * -0.55;
        step[1] = Math.max(0, -Math.sin(since * 6.2)) * -0.55;
        headTilt -= sway * 0.9;
        tailEnergy = 3;
        break;
      }
      case "celebrate-special": {
        // Crouches, then one high jump with two turns, and lands cheering.
        const crouch = smooth(since / 0.35) * (1 - smooth((since - 0.35) / 0.2));
        const air = Math.min(1, Math.max(0, (since - 0.45) / 1.15));
        jump = Math.sin(air * Math.PI) * 0.55 - crouch * 0.12 + (since > 1.7 ? Math.abs(Math.sin((since - 1.7) * 6)) * 0.17 : 0);
        turn = smooth(air) * Math.PI * 4;
        spread[0] = spread[1] = 0.3 + smooth((since - 0.4) / 0.3) * 2.3 + Math.sin(since * 15) * 0.12;
        lean = crouch * 0.25;
        step[0] = step[1] = Math.sin(air * Math.PI) * -0.6;
        tailEnergy = 3.5;
        break;
      }
    }

    rig.mover.position.y = lift + jump + (lift > 0 ? Math.sin(time * 1.5) * 0.035 : 0);
    rig.mover.rotation.set(lean * 0.6, turn, -sway * 0.5);
    rig.torso.position.y = torsoY + breathe * 0.008;
    rig.torso.rotation.set(lean, 0, sway);
    rig.head.rotation.set(headNod, 0, headTilt);
    rig.arms.forEach((arm, index) => {
      const side = index === 0 ? -1 : 1;
      const calm = action === "idle" || action === "listen";
      if (hugs[index] && calm) arm.rotation.set(-1.05, side * -0.55, side * 0.1);
      else arm.rotation.set(-raise[index], 0, side * spread[index]);
    });
    rig.legs.forEach((leg, index) => leg.rotation.set(step[index], 0, 0));
    // Eyes close for a moment every few seconds, and smile while celebrating.
    const blink = time % 3.7 < 0.13 ? 0.08 : 1;
    const happy = action.startsWith("celebrate") && since > 0.2;
    for (const eye of rig.eyes) {
      eye.visible = !happy;
      eye.scale.y = blink;
    }
    for (const eye of rig.happyEyes) eye.visible = happy;
    rig.tails.forEach((tail, index) => {
      const base = tail.userData.base as THREE.Euler;
      tail.rotation.set(base.x + Math.sin(time * 1.4 * tailEnergy + index * 0.7) * 0.05, base.y, base.z + Math.sin(time * 1.8 * tailEnergy + index * 0.45) * 0.09, base.order);
    });
    for (const item of rig.spinners) item.object.rotation.y = time * item.speed;
    for (const item of rig.wings) item.rotation.set(0, (item.userData.side as number) * (0.42 + Math.sin(time * 2.2 * Math.min(2, tailEnergy)) * 0.2), 0);
  };
}

export function buildCompanion(species: SpeciesId, stage: CompanionStage): CompanionModel {
  if (stage === 0) return egg(species);
  const rig = species === "star-fox" ? starFox(stage) : species === "cloud-dragon" ? cloudDragon(stage) : forgeBear(stage);
  return { root: rig.root, pose: poser(rig) };
}

export function glowOf(species: SpeciesId): string {
  return PALETTES[species].glow;
}
