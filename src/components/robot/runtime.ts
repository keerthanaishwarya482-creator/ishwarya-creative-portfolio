import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createRobot, type RobotPalette } from "./model";
import { createLaboratory } from "./laboratory";
import { robotPose, speechJaw } from "./motion";
import realisticHumanoidRobotModel from "@/assets/models/realistic-humanoid-robot.glb.asset.json";

export type RobotSceneControls = { dispose: () => void };
type RealisticRobot = Awaited<ReturnType<typeof createRobot>>;

export function mountRobotScene(host: HTMLDivElement, callbacks: { ready: () => void; greeting: () => void; error: () => void }): RobotSceneControls {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, host.clientWidth < 700 ? 1 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = host.clientWidth >= 700;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  host.appendChild(canvas);
  canvas.setAttribute("aria-label", "Realistic silver humanoid robot in a futuristic robotics laboratory. Activate the robot to hear its introduction.");
  canvas.setAttribute("role", "img");
  const scene = new THREE.Scene();
  const resolve = (name: string) => {
    const c = document.createElement("canvas"); c.width = c.height = 1;
    const ctx = c.getContext("2d");
    if (!ctx) return new THREE.Color();
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    return new THREE.Color().setRGB((data[0] ?? 0) / 255, (data[1] ?? 0) / 255, (data[2] ?? 0) / 255, THREE.SRGBColorSpace);
  };
  const palette: RobotPalette = { armor: resolve("--robot-armor"), metal: resolve("--robot-metal"), dark: resolve("--lab-structure"), blue: resolve("--primary"), cyan: resolve("--glow"), violet: resolve("--lab-violet") };
  const background = resolve("--background");
  scene.background = background;
  scene.fog = new THREE.Fog(background, 12, 31);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const softboxMaterials: THREE.MeshBasicMaterial[] = [];
  const softboxGeometry = new THREE.PlaneGeometry(3, 5);
  for (const position of [[-4, 3, 3], [4, 3, 2], [0, 6, 0]]) {
    const material = new THREE.MeshBasicMaterial({ color: palette.armor.clone().multiplyScalar(2.2), side: THREE.DoubleSide, toneMapped: false });
    softboxMaterials.push(material);
    const panel = new THREE.Mesh(softboxGeometry, material);
    panel.position.set(position[0] ?? 0, position[1] ?? 0, position[2] ?? 0);
    panel.lookAt(0, 2, 0);
    room.add(panel);
  }
  const environment = pmrem.fromScene(room, 0.06);
  softboxGeometry.dispose();
  softboxMaterials.forEach((material) => material.dispose());
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.72;
  room.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  const lab = createLaboratory(palette, host.clientWidth < 700);
  scene.add(lab.root);
  scene.add(new THREE.HemisphereLight(palette.armor, palette.metal, 0.75));
  const key = new THREE.DirectionalLight(palette.armor, 2.35);
  key.position.set(-3, 8, 6);
  key.castShadow = renderer.shadowMap.enabled;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7;
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(palette.blue, 0.9);
  rim.position.set(6, 4, -3);
  scene.add(rim);
  const violet = new THREE.DirectionalLight(palette.violet, 0.68);
  violet.position.set(-1, 5, -3);
  scene.add(violet);
  const coreLight = new THREE.PointLight(palette.blue, 0.35, 2.5);
  coreLight.position.set(2.7, 3.7, 0.8);
  scene.add(coreLight);

  let robot: RealisticRobot | null = null;
  let modelReady = false;
  let disposed = false;
  let dirty = true;
  let visible = true;
  let speaking = false;
  let ready = false;
  let time = 0;
  let frame = 0;
  let slowFrames = 0;
  let mobile = false;
  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  let hovered = false;
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = media.matches;

  void createRobot(palette, realisticHumanoidRobotModel.url).then((next) => {
    if (disposed) { next.dispose(); return; }
    robot = next;
    robot.root.position.x = 2.7;
    robot.root.rotation.y = -0.22;
    scene.add(robot.root);
    modelReady = true;
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }).catch((error: unknown) => {
    if (disposed) return;
    console.error("The realistic robot could not be loaded", error);
    callbacks.error();
  });

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    mobile = window.innerWidth < 768;
    camera.aspect = width / Math.max(height, 1);
    if (mobile) {
      camera.position.set(3.6, 2.9, 10.5);
      camera.lookAt(2.7, 2.65, 0);
      camera.fov = 37;
    } else {
      const narrow = width < 1050;
      const baseDistance = narrow ? 11.2 : 9.6;
      const distance = baseDistance * Math.max(1, 1.12 / camera.aspect);
      camera.position.set(0.4, 3.05, distance);
      camera.lookAt(0.4, 2.65, 0);
      camera.fov = 40;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    dirty = true;
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || reducedMotion) return;
    const bounds = host.getBoundingClientRect();
    if (event.clientY < bounds.top || event.clientY > bounds.bottom) { target.set(0, 0); hovered = false; return; }
    target.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    if (robot) {
      pointer.copy(target);
      raycaster.setFromCamera(pointer, camera);
      hovered = raycaster.intersectObject(robot.root, true).length > 0;
      canvas.style.cursor = hovered ? "pointer" : "default";
    }
    dirty = true;
  };
  const click = (event: PointerEvent) => {
    if (!robot) return;
    const bounds = host.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(robot.root, true).length) callbacks.greeting();
  };
  const onLeave = () => { target.set(0, 0); hovered = false; dirty = true; };
  const onSpeaking = (event: Event) => {
    if (event instanceof CustomEvent) { speaking = event.detail === true; dirty = true; }
  };
  const onReduced = () => {
    reducedMotion = media.matches;
    if (reducedMotion) target.set(0, 0);
    dirty = true;
  };
  const contextLost = (event: Event) => { event.preventDefault(); callbacks.error(); };
  const observer = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; dirty = true; });
  const onVisibility = () => { dirty = true; };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("portfolio:speaking", onSpeaking);
  canvas.addEventListener("pointerup", click);
  host.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", contextLost);
  media.addEventListener("change", onReduced);
  document.addEventListener("visibilitychange", onVisibility);
  observer.observe(host);
  intersection.observe(host);
  resize();

  let previous = performance.now();
  const debugWindow = window as Window & { __robot?: { lookAt: (x: number, y: number) => void; sim: (seconds: number) => void; readonly pose: ReturnType<typeof robotPose> } };
  if (import.meta.env.DEV) debugWindow.__robot = {
    lookAt: (x, y) => { target.set(x, y); dirty = true; },
    sim: (seconds) => { time += Math.max(0, seconds); dirty = true; },
    get pose() { return robotPose(target.x, target.y); },
  };
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const rawDelta = (now - previous) / 1000;
    const delta = Math.min(rawDelta, 0.05);
    previous = now;
    if (disposed || !visible || document.hidden || (reducedMotion && !dirty)) return;
    const damping = 1 - Math.exp(-4 * delta);
    if (!reducedMotion) time += delta;
    if (robot) {
      const pose = robotPose(target.x, target.y);
      robot.head.rotation.y = THREE.MathUtils.lerp(robot.head.rotation.y, reducedMotion ? 0 : pose.headYaw, damping);
      robot.head.rotation.x = THREE.MathUtils.lerp(robot.head.rotation.x, reducedMotion ? 0 : pose.headPitch, damping);
      robot.jaw.rotation.x = speechJaw(time, speaking, reducedMotion);
      robot.eyes.position.x = reducedMotion ? 0 : target.x * 0.004;
      robot.eyesMaterial.color.lerp(hovered || speaking ? palette.cyan : palette.blue, damping);
    }
    if (!reducedMotion) {
      lab.halo.rotation.z = time * 0.035;
      lab.particles.position.y = Math.sin(time * 0.25) * 0.15;
      lab.screens.forEach((screen, i) => { screen.position.y += Math.sin(time * 0.6 + i) * delta * 0.01; });
    }
    lab.ringMaterial.opacity = hovered ? 0.9 : 0.65;
    renderer.render(scene, camera);
    dirty = false;
    frame++;
    if (!ready && modelReady) { ready = true; host.dataset['sceneReady'] = "true"; callbacks.ready(); }
    if (frame > 30 && rawDelta > 0.04) slowFrames++;
    if (slowFrames > 45 && renderer.getPixelRatio() > 0.85) { renderer.setPixelRatio(Math.max(0.85, renderer.getPixelRatio() - 0.15)); slowFrames = 0; }
    if (import.meta.env.DEV) { host.dataset['drawCalls'] = String(renderer.info.render.calls); host.dataset['triangles'] = String(renderer.info.render.triangles); }
  });

  return {
    dispose: () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      observer.disconnect(); intersection.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("portfolio:speaking", onSpeaking);
      host.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", click);
      canvas.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onReduced);
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          object.geometry.dispose();
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => materials.add(material));
        }
      });
      materials.forEach((material) => material.dispose());
      lab.textures.forEach((texture) => texture.dispose());
      robot?.dispose();
      if (import.meta.env.DEV) delete debugWindow.__robot;
      key.shadow.map?.dispose(); environment.dispose(); renderer.dispose(); canvas.remove();
      delete host.dataset['sceneReady'];
    },
  };
}
