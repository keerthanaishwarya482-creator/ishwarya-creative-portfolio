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
  const armor = new THREE.MeshStandardMaterial({ color: palette.armor, metalness: 0.45, roughness: 0.24 });
  const metal = new THREE.MeshStandardMaterial({ color: palette.metal, metalness: 0.92, roughness: 0.23 });
  const dark = new THREE.MeshStandardMaterial({ color: palette.dark, metalness: 0.7, roughness: 0.38 });
  const energy = new THREE.MeshBasicMaterial({ color: palette.blue, toneMapped: false });
  const eyesMaterial = new THREE.MeshBasicMaterial({ color: palette.blue, toneMapped: false });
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
  const box = (p: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material = armor, radius = 0.08) => add(p, new RoundedBoxGeometry(w, h, d, 2, radius), m, x, y, z);
  const joint = (p: THREE.Group, radius: number, x: number, y: number, z: number) => add(p, new THREE.SphereGeometry(radius, 16, 10), dark, x, y, z);
  const cylinder = (p: THREE.Group, r: number, h: number, x: number, y: number, z: number, m: THREE.Material = metal) => add(p, new THREE.CylinderGeometry(r, r, h, 18), m, x, y, z);

  box(body, 0.91, 0.4, 0.54, 0, 2.35, 0, metal);
  box(body, 0.72, 0.33, 0.16, 0, 2.35, 0.29);
  cylinder(body, 0.28, 0.65, 0, 2.92, 0, dark);
  for (let i = 0; i < 4; i++) box(body, 0.62 - i * 0.035, 0.09, 0.48, 0, 2.67 + i * 0.13, 0, metal, 0.025);
  const chest = new THREE.Group();
  chest.position.y = 3.75;
  body.add(chest);
  box(chest, 1.46, 1.02, 0.7, 0, 0, 0, armor, 0.15);
  for (const side of [-1, 1]) {
    const plate = box(chest, 0.57, 0.35, 0.12, side * 0.39, 0.19, 0.37, metal, 0.04);
    plate.rotation.z = side * 0.15;
    box(chest, 0.34, 0.025, 0.02, side * 0.41, 0.2, 0.445, energy, 0.01);
    for (let j = 0; j < 3; j++) box(chest, 0.16, 0.04, 0.025, side * 0.48, -0.18 - j * 0.08, 0.365, dark, 0.015);
  }
  const coreRing = add(chest, new THREE.TorusGeometry(0.215, 0.035, 8, 32), metal, 0, -0.02, 0.43);
  const coreLight = add(chest, new THREE.CircleGeometry(0.174, 32), energy, 0, -0.02, 0.435);
  coreRing.name = "EnergyCoreRing";
  coreLight.name = "EnergyCore";
  cylinder(body, 0.16, 0.28, 0, 4.47, 0);
  const head = new THREE.Group();
  head.position.set(0, 4.95, 0);
  body.add(head);
  box(head, 0.77, 0.82, 0.68, 0, 0, 0, armor, 0.16);
  box(head, 0.65, 0.32, 0.1, 0, 0.06, 0.32, dark, 0.08);
  box(head, 0.44, 0.17, 0.12, 0, -0.26, 0.31, metal, 0.05);
  box(head, 0.2, 0.024, 0.025, 0, -0.24, 0.38, dark, 0.01);
  box(head, 0.12, 0.58, 0.15, 0, 0.18, -0.31, metal, 0.04);
  const eyes = new THREE.Group();
  head.add(eyes);
  for (const side of [-1, 1]) {
    box(eyes, 0.19, 0.045, 0.025, side * 0.165, 0.065, 0.38, eyesMaterial, 0.015);
    const ear = cylinder(head, 0.155, 0.09, side * 0.42, 0, 0);
    ear.rotation.z = Math.PI / 2;
    const earLight = cylinder(head, 0.09, 0.1, side * 0.425, 0, 0, energy);
    earLight.rotation.z = Math.PI / 2;
    box(head, 0.11, 0.12, 0.16, side * 0.33, -0.25, 0.12, metal);
  }
  const shoulders: THREE.Group[] = [];
  const elbows: THREE.Group[] = [];
  const wrists: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.94, 4.02, 0);
    body.add(shoulder);
    shoulders.push(shoulder);
    joint(shoulder, 0.225, 0, 0, 0);
    box(shoulder, 0.44, 0.34, 0.53, side * 0.04, 0.025, 0);
    box(shoulder, 0.3, 0.65, 0.35, 0, -0.52, 0, armor, 0.1);
    cylinder(shoulder, 0.065, 0.52, side * 0.16, -0.47, 0);
    const elbow = new THREE.Group();
    elbow.position.y = -0.94;
    shoulder.add(elbow);
    elbows.push(elbow);
    joint(elbow, 0.15, 0, 0, 0);
    box(elbow, 0.34, 0.68, 0.39, 0, -0.43, 0, armor, 0.1);
    box(elbow, 0.055, 0.37, 0.025, 0, -0.4, 0.205, energy, 0.015);
    const wrist = new THREE.Group();
    wrist.position.y = -0.85;
    elbow.add(wrist);
    wrists.push(wrist);
    joint(wrist, 0.1, 0, 0, 0);
    box(wrist, 0.23, 0.27, 0.14, 0, -0.19, 0, metal, 0.04);
    box(wrist, 0.19, 0.19, 0.045, 0, -0.17, 0.085, armor, 0.025);
    for (let finger = 0; finger < 4; finger++) {
      const x = (finger - 1.5) * 0.057;
      const length = finger === 0 || finger === 3 ? 0.18 : 0.23;
      for (let part = 0; part < 3; part++) {
        box(wrist, 0.043, length / 3 - 0.007, 0.065, x, -0.335 - part * length / 3, 0.008, part % 2 ? metal : armor, 0.012);
      }
    }
    const thumb = box(wrist, 0.058, 0.17, 0.07, side * 0.15, -0.2, 0.025, armor, 0.015);
    thumb.rotation.z = side * 0.45;
    shoulder.rotation.z = side * 0.075;
    elbow.rotation.x = -0.09;
  }
  for (const side of [-1, 1]) {
    const x = side * 0.3;
    joint(body, 0.22, x, 2.16, 0);
    box(body, 0.43, 0.89, 0.46, x, 1.66, 0, armor, 0.13);
    box(body, 0.2, 0.52, 0.03, x, 1.72, 0.24, metal, 0.04);
    joint(body, 0.175, x, 1.08, 0);
    box(body, 0.3, 0.25, 0.14, x, 1.09, 0.18, metal);
    box(body, 0.38, 0.76, 0.4, x, 0.59, 0, armor, 0.1);
    box(body, 0.05, 0.42, 0.035, x, 0.61, 0.215, energy, 0.015);
    cylinder(body, 0.075, 0.62, x + side * 0.19, 0.63, -0.03);
    joint(body, 0.12, x, 0.14, 0);
    box(body, 0.43, 0.19, 0.7, x, 0.05, 0.17, armor, 0.07);
    box(body, 0.43, 0.06, 0.72, x, -0.045, 0.17, dark, 0.02);
  }
  const groups = [body, chest, head, eyes, ...shoulders, ...elbows, ...wrists];
  groups.forEach(batchStatic);
  return { root, body, chest, head, eyes, shoulders, elbows, wrists, energy, eyesMaterial };
}