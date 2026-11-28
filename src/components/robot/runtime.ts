import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { createRobot, type RobotPalette } from "./model";
import { createLaboratory } from "./laboratory";
import { robotPose } from "./motion";

export type RobotSceneControls = { greet: () => void; setPaused: (value: boolean) => void; dispose: () => void };

export function mountRobotScene(host: HTMLDivElement, callbacks: { ready: () => void; greeting: () => void; error: () => void }): RobotSceneControls | null {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, host.clientWidth < 700 ? 1 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = host.clientWidth >= 700;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  host.appendChild(canvas);
  canvas.setAttribute("aria-label", "Silver humanoid robot in a futuristic robotics laboratory");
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
  // Local broad softboxes supply clean reflections, not bright scene decoration.
  const softboxMaterials: THREE.MeshBasicMaterial[] = [];
  const softboxGeometry = new THREE.PlaneGeometry(3, 5);
  for (const position of [[-4, 3, 3], [4, 3, 2], [0, 6, 0]]) {
    const material = new THREE.MeshBasicMaterial({ color: palette.armor.clone().multiplyScalar(2.2), side: THREE.DoubleSide, toneMapped: false });
    softboxMaterials.push(material);
    const panel = new THREE.Mesh(softboxGeometry, material);
    panel.position.set(position[0] ?? 0, position[1] ?? 0, position[2] ?? 0);
    panel.lookAt(0, 2, 0); room.add(panel);
  }
  const environment = pmrem.fromScene(room, 0.06);
  softboxGeometry.dispose(); softboxMaterials.forEach((material) => material.dispose());
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.65;
  room.dispose();
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  const robot = createRobot(palette);
  robot.root.position.x = 2.7;
  robot.root.rotation.y = -0.2;
  scene.add(robot.root);
  const lab = createLaboratory(palette, host.clientWidth < 700);
  scene.add(lab.root);
  scene.add(new THREE.HemisphereLight(palette.armor, palette.metal, 0.85));
  const key = new THREE.DirectionalLight(palette.armor, 2.2);
  key.position.set(-3, 8, 6);
  key.castShadow = renderer.shadowMap.enabled;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7;
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(palette.blue, 0.85);
  rim.position.set(6, 4, -3);
  scene.add(rim);
  const violet = new THREE.DirectionalLight(palette.violet, 0.65);
  violet.position.set(-1, 5, -3);
  scene.add(violet);
  const coreLight = new THREE.PointLight(palette.blue, 0.5, 2.5);
  coreLight.position.set(2.7, 3.7, 0.8);
  scene.add(coreLight);
  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  let hovered = false;
  let speaking = false;
  const onSpeaking = (event: Event) => { if (event instanceof CustomEvent) speaking = event.detail === true; };
  window.addEventListener("portfolio:speaking", onSpeaking);
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  let dirty = true;
  let disposed = false;
  let time = 0;
  let elapsed = 0;
  let frame = 0;
  let slowFrames = 0;
  let mobile = false;
  const greeting = { amount: 0, wave: 0 };
  let timeline: gsap.core.Timeline | null = null;
  const shoulder = robot.shoulders[1];
  const elbow = robot.elbows[1];
  const wrist = robot.wrists[1];
  const wave = (message = true) => {
    if (message) callbacks.greeting();
    if (paused) { dirty = true; return; }
    timeline?.kill();
    timeline = gsap.timeline();
    timeline.to(greeting, { amount: 1, duration: 0.85, ease: "power2.inOut" })
      .to(greeting, { wave: 1, duration: 1.6, ease: "none" })
      .to(greeting, { amount: 0, wave: 0, duration: 0.85, ease: "power2.inOut" });
  };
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
      camera.position.set(0.4, 3.05, narrow ? 11.2 : 9.6);
      camera.lookAt(0.4, 2.65, 0);
      camera.fov = 40;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    dirty = true;
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || paused) return;
    const bounds = host.getBoundingClientRect();
    if (event.clientY < bounds.top || event.clientY > bounds.bottom) { target.set(0, 0); hovered = false; return; }
    target.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    pointer.copy(target);
    raycaster.setFromCamera(pointer, camera);
    hovered = raycaster.intersectObject(robot.root, true).length > 0;
    canvas.style.cursor = hovered ? "pointer" : "default";
    dirty = true;
  };
  const click = (event: PointerEvent) => {
    const bounds = host.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(robot.root, true).length) wave();
  };
  const onLeave = () => { target.set(0, 0); hovered = false; dirty = true; };
  const scroll = () => { elapsed = Math.min(1, window.scrollY / Math.max(host.clientHeight, 1)); dirty = true; };
  const contextLost = (event: Event) => { event.preventDefault(); callbacks.error(); };
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onReduced = () => { if (media.matches) { paused = true; timeline?.pause(); dirty = true; } };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("scroll", scroll, { passive: true });
  canvas.addEventListener("pointerup", click);
  host.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", contextLost);
  media.addEventListener("change", onReduced);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible && !paused && !document.hidden) timeline?.resume(); else timeline?.pause();
    dirty = true;
  });
  intersection.observe(host);
  const onVisibility = () => { if (document.hidden) timeline?.pause(); else if (visible && !paused) timeline?.resume(); dirty = true; };
  document.addEventListener("visibilitychange", onVisibility);
  resize();
  let previous = performance.now();
  let ready = false;
  const debugWindow = window as Window & { __robot?: { lookAt: (x: number, y: number) => void; sim: (seconds: number) => void; readonly pose: ReturnType<typeof robotPose> } };
  if (import.meta.env.DEV) debugWindow.__robot = {
    lookAt: (x, y) => { target.set(x, y); dirty = true; },
    sim: (seconds) => { time += Math.max(0, seconds); dirty = true; },
    get pose() { return robotPose(time, target.x, target.y, greeting.amount, greeting.wave); },
  };
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const rawDelta = (now - previous) / 1000;
    const delta = Math.min(rawDelta, 0.05);
    previous = now;
    if (disposed || !visible || document.hidden || (paused && !dirty)) return;
    const damping = 1 - Math.exp(-4 * delta);
    if (!paused) {
      time += delta;
      const pose = robotPose(time, target.x, target.y, greeting.amount, greeting.wave);
      robot.head.rotation.y = THREE.MathUtils.lerp(robot.head.rotation.y, pose.headYaw, damping);
      robot.head.rotation.x = THREE.MathUtils.lerp(robot.head.rotation.x, pose.headPitch, damping);
      robot.head.rotation.z = pose.headRoll;
      robot.body.rotation.y = THREE.MathUtils.lerp(robot.body.rotation.y, target.x * 0.06, damping);
      robot.body.rotation.z = Math.sin(time * 0.6) * 0.004;
      robot.body.position.y = pose.breath;
      robot.chest.scale.z = 1 + pose.breath;
      robot.eyes.scale.y = pose.blink;
      robot.jaw.position.y = -0.17 - (speaking ? (0.5 + 0.5 * Math.sin(time * 21)) * 0.024 : 0);
      robot.eyes.position.x = target.x * 0.017;
      if (shoulder) shoulder.rotation.z = pose.shoulder;
      if (elbow) elbow.rotation.x = pose.elbow - elapsed * 0.04;
      if (wrist) wrist.rotation.z = pose.wrist;
      const restingShoulder = robot.shoulders[0];
      if (restingShoulder) restingShoulder.rotation.z = -0.08 - Math.sin(time * 0.7) * 0.012;
      lab.halo.rotation.z = time * 0.055;
      lab.particles.position.y = Math.sin(time * 0.25) * 0.2;
      lab.screens.forEach((screen, i) => { screen.position.y += Math.sin(time * 0.6 + i) * delta * 0.015; });
      if (!mobile) camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0.4 + target.x * 0.12, damping);
    }
    if (!paused) {
      robot.eyesMaterial.color.lerp(hovered || speaking || greeting.amount > 0.2 ? palette.cyan : palette.blue, damping);
      lab.ringMaterial.opacity = hovered ? 0.95 : 0.65;
    }
    renderer.render(scene, camera);
    dirty = false;
    frame++;
    if (!ready) { ready = true; host.dataset['sceneReady'] = "true"; callbacks.ready(); wave(false); }
    if (frame > 30 && rawDelta > 0.04) slowFrames++;
    if (slowFrames > 45 && renderer.getPixelRatio() > 0.85) { renderer.setPixelRatio(Math.max(0.85, renderer.getPixelRatio() - 0.15)); slowFrames = 0; }
    if (import.meta.env.DEV) { host.dataset['drawCalls'] = String(renderer.info.render.calls); host.dataset['triangles'] = String(renderer.info.render.triangles); }
  });
  return {
    greet: () => wave(),
    setPaused: (value) => { paused = value; if (value) timeline?.pause(); else if (visible) timeline?.resume(); dirty = true; },
    dispose: () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      timeline?.kill();
      observer.disconnect(); intersection.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("portfolio:speaking", onSpeaking);
      window.removeEventListener("scroll", scroll);
      host.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", click);
      canvas.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onReduced);
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          object.geometry.dispose();
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((m) => materials.add(m));
        }
      });
      materials.forEach((m) => m.dispose()); lab.textures.forEach((t) => t.dispose());
      robot.textures.forEach((texture) => texture.dispose());
      if (import.meta.env.DEV) delete debugWindow.__robot;
      key.shadow.map?.dispose(); environment.dispose(); renderer.dispose(); canvas.remove();
      delete host.dataset['sceneReady'];
    },
  };
}