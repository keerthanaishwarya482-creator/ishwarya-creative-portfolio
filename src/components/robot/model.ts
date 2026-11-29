import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type RobotPalette = { armor: THREE.Color; metal: THREE.Color; dark: THREE.Color; blue: THREE.Color; cyan: THREE.Color; violet: THREE.Color };

// Merge only static laboratory pieces; imported character joints stay independent.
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

export async function createRobot(palette: RobotPalette, url: string) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  const asset = gltf.scene;
  const find = (name: string) => {
    let match: THREE.Object3D | undefined;
    asset.traverse((object) => {
      if (object.name.replaceAll("_", " ").toLowerCase() === name.toLowerCase()) match = object;
    });
    return match;
  };
  const shell = find("Head shell");
  const sensors = find("Head side sensors");
  const visor = find("Face visor");
  if (!shell || !sensors || !visor) throw new Error("The realistic robot's facial parts could not be prepared.");

  const head = new THREE.Group();
  head.name = "HeadTrackingPivot";
  head.position.set(0, 1.525, 0);
  asset.add(head);
  head.attach(shell);
  head.attach(sensors);

  // The visor is a single mechanical faceplate, articulated subtly only while speaking.
  const jaw = new THREE.Group();
  jaw.name = "SpeakingFaceplatePivot";
  jaw.position.set(0, 1.56, 0.02);
  asset.add(jaw);
  jaw.attach(visor);
  head.attach(jaw);

  const eyesMaterial = new THREE.MeshBasicMaterial({ color: palette.cyan, toneMapped: false });
  const eyes = new THREE.Group();
  eyes.name = "PrecisionOptics";
  jaw.add(eyes);
  for (const side of [-1, 1]) {
    const optic = new THREE.Mesh(new RoundedBoxGeometry(0.044, 0.006, 0.008, 2, 0.002), eyesMaterial);
    optic.position.set(side * 0.035, 0.078, 0.157);
    eyes.add(optic);
  }

  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  asset.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.castShadow = true;
    object.receiveShadow = true;
    const list = Array.isArray(object.material) ? object.material : [object.material];
    list.forEach((material) => {
      materials.add(material);
      if (material instanceof THREE.MeshStandardMaterial) material.envMapIntensity = 0.9;
      Object.values(material).forEach((value) => { if (value instanceof THREE.Texture) textures.add(value); });
    });
  });

  asset.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(asset);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 5.35 / size.y;
  asset.scale.setScalar(scale);
  asset.position.set(-center.x * scale, -bounds.min.y * scale - 0.07, -center.z * scale);
  const root = new THREE.Group();
  root.name = "RealisticHumanoidRobot";
  root.add(asset);

  const dispose = () => {
    asset.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    eyesMaterial.dispose();
  };
  return { root, head, eyes, jaw, eyesMaterial, dispose };
}
