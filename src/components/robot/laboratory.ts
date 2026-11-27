import * as THREE from "three";
import { batchStatic, type RobotPalette } from "./model";

export function createLaboratory(palette: RobotPalette, mobile: boolean) {
  const root = new THREE.Group();
  const structure = new THREE.Group();
  root.add(structure);
  const graphite = new THREE.MeshStandardMaterial({ color: palette.dark, metalness: 0.65, roughness: 0.4 });
  const silver = new THREE.MeshStandardMaterial({ color: palette.metal, metalness: 0.85, roughness: 0.3 });
  const cyan = new THREE.MeshBasicMaterial({ color: palette.cyan });
  const violet = new THREE.MeshBasicMaterial({ color: palette.violet });
  const glass = new THREE.MeshBasicMaterial({ color: palette.blue, transparent: true, opacity: 0.055, side: THREE.DoubleSide, depthWrite: false });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material = graphite) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    structure.add(mesh);
    return mesh;
  };
  const floorCanvas = document.createElement("canvas");
  floorCanvas.width = floorCanvas.height = 256;
  const ctx = floorCanvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = `#${palette.dark.getHexString(THREE.SRGBColorSpace)}`;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = `#${palette.metal.getHexString(THREE.SRGBColorSpace)}`;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, 254, 254);
    for (let i = 0; i < 32; i++) { ctx.beginPath(); ctx.moveTo(i * 8, 0); ctx.lineTo(i * 8, 256); ctx.stroke(); }
  }
  const floorTexture = new THREE.CanvasTexture(floorCanvas);
  floorTexture.colorSpace = THREE.SRGBColorSpace;
  floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
  floorTexture.repeat.set(12, 10);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ map: floorTexture, color: palette.metal, roughness: 0.27, metalness: 0.8 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.24, -3);
  floor.receiveShadow = true;
  root.add(floor);
  box(30, 8, 0.2, 0, 3.7, -6.5);
  for (let x = -12; x <= 12; x += 3) {
    box(0.07, 7, 0.15, x, 3.3, -6.3, silver);
    box(0.028, 5.8, 0.035, x + 0.1, 3.2, -6.18, x % 2 ? violet : cyan);
  }
  for (let z = -6; z <= 6; z += 3) {
    box(22, 0.014, 0.025, 0, -0.225, z, silver);
    box(0.024, 0.016, 2, 2.7, -0.218, z, cyan);
  }
  box(0.9, 0.75, 1.3, 6.2, 0.15, -3);
  box(0.55, 1.5, 0.55, 6.2, 1.05, -3, silver);
  box(1.8, 0.15, 0.5, 5.7, 1.85, -3, graphite);
  box(0.025, 2.2, 0.025, 6.7, 1.1, -2.7, violet);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.14, 64), graphite);
  pedestal.position.set(2.7, -0.16, 0);
  pedestal.receiveShadow = true;
  root.add(pedestal);
  const ringMaterial = new THREE.MeshBasicMaterial({ color: palette.cyan, transparent: true, opacity: 0.65 });
  for (const radius of [1.36, 1.62]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.012, 6, 72), ringMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(2.7, -0.08, 0);
    root.add(ring);
  }
  const halo = new THREE.Group();
  halo.position.set(2.7, 3.3, -1.4);
  root.add(halo);
  for (let i = 0; i < 3; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(2.15 + i * 0.16, i === 0 ? 0.018 : 0.008, 6, 100, Math.PI * (i === 0 ? 1.6 : 1.15)), new THREE.MeshBasicMaterial({ color: i === 2 ? palette.violet : palette.cyan, transparent: true, opacity: i === 0 ? 0.5 : 0.25 }));
    arc.rotation.z = i * 1.7;
    halo.add(arc);
  }
  const screens: THREE.Group[] = [];
  const textures: THREE.Texture[] = [floorTexture];
  const panels = mobile ? [[4.7, 3.8, -2.8]] : [[0.3, 4.1, -4.2], [5.2, 4.2, -2.6], [5.8, 2.4, -1.8]];
  panels.forEach((position, i) => {
    const panel = new THREE.Group();
    panel.position.set(position[0] ?? 0, position[1] ?? 0, position[2] ?? 0);
    panel.rotation.y = -0.15;
    root.add(panel);
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.08), glass);
    panel.add(frame);
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.65, 1.08)), new THREE.LineBasicMaterial({ color: palette.cyan, transparent: true, opacity: 0.55 }));
    panel.add(outline);
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 320;
    const c = canvas.getContext("2d");
    if (c) {
      c.strokeStyle = c.fillStyle = `#${palette.cyan.getHexString(THREE.SRGBColorSpace)}`;
      c.font = "22px monospace";
      c.fillText(["SYSTEM / CREATIVE CORE", "NEURAL INTERFACE", "LAB / PORTFOLIO"][i] ?? "LAB", 24, 42);
      c.globalAlpha = 0.65;
      for (let j = 0; j < 6; j++) {
        c.fillRect(24, 76 + j * 31, 25 + ((j * 73 + i * 21) % 130), 3);
        c.fillRect(215, 76 + j * 31, 40 + ((j * 43) % 220), 3);
      }
      c.beginPath();
      for (let j = 0; j < 32; j++) c.lineTo(24 + j * 15, 275 - Math.sin(j * 0.65 + i) * 16);
      c.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.push(texture);
    const display = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    display.position.z = 0.01;
    panel.add(display);
    screens.push(panel);
  });
  const positions: number[] = [];
  for (let i = 0; i < (mobile ? 22 : 65); i++) positions.push(Math.sin(i * 8.7) * 7, 0.5 + ((i * 37) % 100) / 18, Math.cos(i * 4.2) * 4 - 2);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const particles = new THREE.Points(geometry, new THREE.PointsMaterial({ color: palette.cyan, size: 0.018, transparent: true, opacity: 0.5, depthWrite: false }));
  root.add(particles);
  batchStatic(structure);
  return { root, halo, particles, screens, textures, ringMaterial };
}