import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type RobotPalette = { armor: THREE.Color; metal: THREE.Color; dark: THREE.Color; blue: THREE.Color; cyan: THREE.Color; violet: THREE.Color };

// Merge only static pieces within each independently animated joint.
export function batchStatic(group: THREE.Group) {
  group.updateMatrixWorld(true);
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const meshes = group.children.filter((child): child is THREE.Mesh => child instanceof THREE.Mesh && !Array.isArray(child.material));
  for (const mesh of meshes) {
    const material = mesh.material as THREE.Material;
    const geometries = batches.get(material) ?? [];
    const geometry = (mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()).applyMatrix4(mesh.matrix);
    geometries.push(geometry);
    batches.set(material, geometries);
    group.remove(mesh);
    mesh.geometry.dispose();
  }
  for (const [material, geometries] of batches) {
    const merged = mergeGeometries(geometries, false);
    geometries.forEach((geometry) => geometry.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

export function createRobot(palette: RobotPalette) {
  // Deterministic machining marks: data maps stay linear and work without a DOM.
  const pixels = new Uint8Array(128 * 128 * 4);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const n = (x * 17 + y * 131 + (x * y) % 29) % 23;
    const value = 145 + n + (y % 9 === 0 ? 16 : 0);
    const offset = (y * 128 + x) * 4;
    pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = value;
    pixels[offset + 3] = 255;
  }
  const machining = new THREE.DataTexture(pixels, 128, 128);
  machining.wrapS = machining.wrapT = THREE.RepeatWrapping;
  machining.repeat.set(3, 5);
  machining.needsUpdate = true;
  const armor = new THREE.MeshPhysicalMaterial({ color: palette.armor, metalness: 0.48, roughness: 0.28, roughnessMap: machining, clearcoat: 0.48, clearcoatRoughness: 0.22 });
  const metal = new THREE.MeshStandardMaterial({ color: palette.metal, metalness: 0.95, roughness: 0.36, roughnessMap: machining });
  const dark = new THREE.MeshStandardMaterial({ color: palette.dark, metalness: 0.68, roughness: 0.42, roughnessMap: machining });
  const energy = new THREE.MeshBasicMaterial({ color: palette.blue, toneMapped: false });
  const eyesMaterial = new THREE.MeshBasicMaterial({ color: palette.cyan, toneMapped: false });
  const root = new THREE.Group();
  root.name = "PortfolioCompanion";
  const body = new THREE.Group();
  root.add(body);
  const add = (parent: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (p: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material = armor, radius = 0.04) => add(p, new RoundedBoxGeometry(w, h, d, 2, radius), m, x, y, z);
  const oval = (p: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material = armor) => {
    const mesh = add(p, new THREE.SphereGeometry(1, 24, 16), m, x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  };
  const cylinder = (p: THREE.Group, r: number, h: number, x: number, y: number, z: number, m: THREE.Material = metal) => add(p, new THREE.CylinderGeometry(r, r, h, 24), m, x, y, z);
  const ring = (p: THREE.Group, r: number, tube: number, x: number, y: number, z: number, m: THREE.Material = metal) => add(p, new THREE.TorusGeometry(r, tube, 8, 32), m, x, y, z);
  // Lathed armor has a continuously curved silhouette, rather than toy-like blocks.
  const shell = (p: THREE.Group, profile: [number, number][], depth: number, x: number, y: number, z: number, m: THREE.Material = armor) => {
    const geometry = new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 32);
    geometry.scale(1, 1, depth);
    return add(p, geometry, m, x, y, z);
  };
  const servo = (p: THREE.Group, r: number, x: number, y: number, z: number) => {
    oval(p, r, r, r, x, y, z, dark);
    const axle = cylinder(p, r * 0.85, r * 2.15, x, y, z);
    axle.rotation.z = Math.PI / 2;
    for (const side of [-1, 1]) {
      const cap = cylinder(p, r * 0.63, 0.025, x + side * r * 1.1, y, z, dark);
      cap.rotation.z = Math.PI / 2;
      const rim = ring(p, r * 0.72, 0.013, x + side * r * 1.12, y, z);
      rim.rotation.y = Math.PI / 2;
    }
  };
  const screws = (p: THREE.Group, x: number, y: number, z: number) => {
    const screw = cylinder(p, 0.018, 0.012, x, y, z, dark);
    screw.rotation.x = Math.PI / 2;
  };

  shell(body, [[0, -0.22], [0.28, -0.2], [0.43, -0.06], [0.43, 0.1], [0.33, 0.23], [0, 0.23]], 0.72, 0, 2.34, 0, dark);
  for (const side of [-1, 1]) oval(body, 0.24, 0.18, 0.22, side * 0.28, 2.35, 0.13);
  cylinder(body, 0.15, 0.66, 0, 2.89, -0.04, dark);
  for (let i = 0; i < 6; i++) {
    cylinder(body, 0.2, 0.047, 0, 2.62 + i * 0.093, 0, metal);
    for (const side of [-1, 1]) cylinder(body, 0.035, 0.66, side * 0.23, 2.91, -0.04, metal);
  }
  const chest = new THREE.Group();
  chest.position.y = 3.73;
  body.add(chest);
  shell(chest, [[0, -0.53], [0.34, -0.53], [0.47, -0.36], [0.63, 0.06], [0.64, 0.29], [0.48, 0.48], [0.22, 0.55], [0, 0.55]], 0.56, 0, 0, 0, dark);
  // Two swept pectoral plates, leaving a recessed sternum and collar seam.
  for (const side of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(0.075, 0.35); shape.quadraticCurveTo(0.36, 0.52, 0.57, 0.27);
    shape.quadraticCurveTo(0.67, 0.09, 0.51, -0.12);
    shape.lineTo(0.12, -0.22); shape.quadraticCurveTo(0.04, 0, 0.075, 0.35);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 12 });
    geometry.scale(side, 1, 1);
    // Mirroring geometry reverses winding; restore outward faces.
    if (side < 0) {
      const index = geometry.index;
      if (index) for (let i = 0; i < index.count; i += 3) {
        const first = index.getX(i); index.setX(i, index.getX(i + 2)); index.setX(i + 2, first);
      }
      else {
        for (const attribute of Object.values(geometry.attributes)) {
          for (let i = 0; i < attribute.count; i += 3) for (let k = 0; k < attribute.itemSize; k++) {
            const a = i * attribute.itemSize + k; const b = (i + 2) * attribute.itemSize + k;
            const previous = attribute.array[a];
            if (previous !== undefined) { attribute.array[a] = attribute.array[b] ?? 0; attribute.array[b] = previous; }
          }
        }
      }
      geometry.computeVertexNormals();
    }
    add(chest, geometry, armor, 0, 0, 0.28);
    const trim = box(chest, 0.32, 0.012, 0.014, side * 0.33, 0.18, 0.43, energy, 0.005);
    trim.rotation.z = side * 0.14;
    oval(chest, 0.26, 0.18, 0.12, side * 0.27, -0.32, 0.2, armor);
    for (let i = 0; i < 4; i++) box(chest, 0.11, 0.02, 0.017, side * 0.43, -0.23 - i * 0.045, 0.3, dark, 0.007);
    screws(chest, side * 0.51, 0.27, 0.43);
    screws(chest, side * 0.31, -0.34, 0.32);
  }
  ring(chest, 0.1, 0.023, 0, 0.01, 0.38);
  add(chest, new THREE.CircleGeometry(0.073, 32), energy, 0, 0.01, 0.385);
  cylinder(body, 0.13, 0.29, 0, 4.43, 0, dark);
  for (let i = 0; i < 4; i++) cylinder(body, 0.16, 0.027, 0, 4.34 + i * 0.063, 0);
  const head = new THREE.Group();
  head.position.set(0, 4.92, 0);
  body.add(head);
  // A helmeted, deliberate face: recessed optics, angled brow and machined jaw.
  oval(head, 0.33, 0.4, 0.31, 0, 0.025, -0.035, armor);
  const face = add(head, new THREE.SphereGeometry(1, 32, 20, 0, Math.PI, 0.72, 1.58), dark, 0, 0.03, 0.004);
  face.scale.set(0.332, 0.395, 0.327);
  const crown = box(head, 0.31, 0.075, 0.19, 0, 0.31, 0.13, armor, 0.022);
  crown.rotation.x = -0.2;
  box(head, 0.02, 0.14, 0.015, 0, 0.255, 0.291, metal, 0.005);
  const jaw = new THREE.Group();
  jaw.name = "ArticulatedVoiceJaw";
  jaw.position.set(0, -0.17, 0.01);
  head.add(jaw);
  const chinShape = new THREE.Shape();
  chinShape.moveTo(-0.23, 0.015); chinShape.lineTo(-0.18, -0.16); chinShape.lineTo(-0.08, -0.22);
  chinShape.lineTo(0.08, -0.22); chinShape.lineTo(0.18, -0.16); chinShape.lineTo(0.23, 0.015); chinShape.closePath();
  add(jaw, new THREE.ExtrudeGeometry(chinShape, { depth: 0.07, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.02 }), armor, 0, 0, 0.2);
  box(jaw, 0.14, 0.016, 0.014, 0, -0.043, 0.298, dark, 0.005);
  box(head, 0.055, 0.13, 0.07, 0, -0.04, 0.32, metal, 0.015);
  const eyes = new THREE.Group(); head.add(eyes);
  for (const side of [-1, 1]) {
    const cheek = box(head, 0.09, 0.17, 0.1, side * 0.245, -0.115, 0.24, armor, 0.02);
    cheek.rotation.z = side * -0.25;
    const socket = box(head, 0.18, 0.054, 0.035, side * 0.133, 0.073, 0.319, metal, 0.012);
    socket.rotation.z = side * 0.12;
    const optic = box(eyes, 0.132, 0.021, 0.012, side * 0.133, 0.069, 0.345, eyesMaterial, 0.006);
    optic.rotation.z = side * 0.12;
    const brow = box(head, 0.22, 0.055, 0.095, side * 0.13, 0.127, 0.293, armor, 0.013);
    brow.rotation.z = side * 0.19;
    box(head, 0.015, 0.13, 0.012, side * 0.267, 0.1, 0.258, dark, 0.004);
    const ear = cylinder(head, 0.095, 0.06, side * 0.332, 0.02, -0.015); ear.rotation.z = Math.PI / 2;
    const earRing = ring(head, 0.062, 0.007, side * 0.365, 0.02, -0.015, metal); earRing.rotation.y = Math.PI / 2;
    screws(head, side * 0.23, -0.21, 0.28);
  }
  const shoulders: THREE.Group[] = [];
  const elbows: THREE.Group[] = [];
  const wrists: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.78, 4.02, 0);
    body.add(shoulder); shoulders.push(shoulder);
    servo(shoulder, 0.19, 0, 0, 0);
    oval(shoulder, 0.23, 0.2, 0.25, side * 0.035, 0.03, 0, armor);
    shell(shoulder, [[0, -0.79], [0.12, -0.76], [0.16, -0.57], [0.19, -0.3], [0.14, -0.2], [0, -0.2]], 0.95, 0, 0, 0);
    cylinder(shoulder, 0.032, 0.48, side * 0.16, -0.49, -0.07);
    screws(shoulder, 0, -0.34, 0.182);
    const elbow = new THREE.Group(); elbow.position.y = -0.88;
    shoulder.add(elbow); elbows.push(elbow);
    servo(elbow, 0.14, 0, 0, 0);
    shell(elbow, [[0, -0.68], [0.1, -0.67], [0.14, -0.47], [0.18, -0.23], [0.13, -0.12], [0, -0.12]], 0.9, 0, 0, 0);
    box(elbow, 0.022, 0.28, 0.018, 0, -0.34, 0.158, energy, 0.006);
    screws(elbow, 0.09, -0.24, 0.145);
    const wrist = new THREE.Group(); wrist.position.y = -0.78;
    elbow.add(wrist); wrists.push(wrist);
    cylinder(wrist, 0.085, 0.12, 0, 0, 0, dark);
    oval(wrist, 0.12, 0.15, 0.075, 0, -0.17, 0, dark);
    oval(wrist, 0.105, 0.11, 0.031, 0, -0.15, 0.07, armor);
    for (let finger = 0; finger < 4; finger++) {
      const x = (finger - 1.5) * 0.057;
      const length = finger === 0 || finger === 3 ? 0.17 : 0.23;
      for (let part = 0; part < 3; part++) {
        const y = -0.285 - part * length / 3;
        oval(wrist, 0.022, length / 6, 0.026, x, y, 0.024 + part * 0.013, part === 1 ? metal : dark);
        oval(wrist, 0.017, 0.02, 0.015, x, y + length / 6, 0.055 + part * 0.013, armor);
      }
    }
    const thumb = oval(wrist, 0.032, 0.105, 0.035, side * 0.135, -0.2, 0.027, dark);
    thumb.rotation.z = side * 0.6;
    shoulder.rotation.z = side * 0.08;
    elbow.rotation.x = -0.13;
  }
  for (const side of [-1, 1]) {
    const x = side * 0.29;
    servo(body, 0.18, x, 2.16, 0);
    shell(body, [[0, -0.49], [0.14, -0.46], [0.21, -0.2], [0.23, 0.19], [0.16, 0.36], [0, 0.36]], 0.94, x, 1.71, 0);
    screws(body, x + side * 0.12, 1.89, 0.18);
    cylinder(body, 0.038, 0.71, x + side * 0.2, 1.68, -0.1, metal);
    servo(body, 0.16, x, 1.13, 0.015);
    oval(body, 0.15, 0.16, 0.073, x, 1.14, 0.163, armor);
    shell(body, [[0, -0.37], [0.11, -0.35], [0.14, -0.2], [0.19, 0.21], [0.16, 0.34], [0, 0.34]], 1.05, x, 0.61, 0);
    box(body, 0.021, 0.28, 0.018, x, 0.67, 0.19, energy, 0.006);
    cylinder(body, 0.042, 0.64, x + side * 0.16, 0.62, -0.1);
    servo(body, 0.09, x, 0.17, 0);
    oval(body, 0.19, 0.105, 0.34, x, 0.055, 0.12, armor);
    box(body, 0.35, 0.048, 0.62, x, -0.032, 0.12, dark, 0.018);
    for (let i = 0; i < 3; i++) box(body, 0.3, 0.015, 0.014, x, 0.05 + i * 0.024, 0.408, metal, 0.004);
  }
  const groups = [body, chest, head, eyes, jaw, ...shoulders, ...elbows, ...wrists];
  groups.forEach(batchStatic);
  return { root, body, chest, head, eyes, jaw, shoulders, elbows, wrists, energy, eyesMaterial, textures: [machining] };
}
