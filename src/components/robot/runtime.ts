import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { createRobot, type RobotPalette } from "./model";
import { createLaboratory } from "./laboratory";

export type RobotSceneControls = { greet: () => void; setPaused: (value: boolean) => void; dispose: () => void };

export function mountRobotScene(host: HTMLDivElement, callbacks: { ready: () => void; greeting: () => void; error: () => void }): RobotSceneControls | null {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, host.clientWidth < 700 ? 1 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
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
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  const robot = createRobot(palette);
  robot.root.position.x = 2.7;
  robot.root.rotation.y = -0.12;
  scene.add(robot.root);
  const lab = createLaboratory(palette, host.clientWidth < 700);
  scene.add(lab.root);
  scene.add(new THREE.HemisphereLight(palette.armor, palette.blue, 1.35));
  const key = new THREE.DirectionalLight(palette.armor, 3.5);
  key.position.set(-3, 8, 6);
  key.castShadow = renderer.shadowMap.enabled;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7;
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(palette.cyan, 2.5);
  rim.position.set(6, 4, -3);
  scene.add(rim);
  const violet = new THREE.PointLight(palette.violet, 15, 14);
  violet.position.set(-3, 3, -3);
  scene.add(violet);
  const coreLight = new THREE.PointLight(palette.blue, 1.8, 2.5);
  coreLight.position.set(2.7, 3.7, 0.8);
  scene.add(coreLight);
  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  let hovered = false;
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
      camera.position.set(0.4, 3.05, narrow ? 13.3 : 11.5);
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
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const rawDelta = (now - previous) / 1000;
    const delta = Math.min(rawDelta, 0.05);
    previous = now;
    if (disposed || !visible || document.hidden || (paused && !dirty)) return;
    const damping = 1 - Math.exp(-4 * delta);
    if (!paused) {
      time += delta;
      robot.head.rotation.y = THREE.MathUtils.lerp(robot.head.rotation.y, THREE.MathUtils.clamp(target.x * 0.38, -0.38, 0.38), damping);
      robot.head.rotation.x = THREE.MathUtils.lerp(robot.head.rotation.x, THREE.MathUtils.clamp(-target.y * 0.18, -0.18, 0.18), damping);
      robot.body.rotation.y = THREE.MathUtils.lerp(robot.body.rotation.y, target.x * 0.09, damping);
      robot.body.position.y = Math.sin(time * 1.5) * 0.012;
      robot.chest.scale.z = 1 + Math.sin(time * 1.5) * 0.015;
      const blink = time % 5.2;
      robot.eyes.scale.y = blink > 4.9 ? Math.max(0.06, Math.abs(blink - 5.04) / 0.14) : 1;
      robot.eyes.position.x = target.x * 0.017;
      if (shoulder) shoulder.rotation.z = 0.075 + greeting.amount * 2.25;
      if (elbow) elbow.rotation.x = -0.09 - greeting.amount * 0.65 - elapsed * 0.08;
      if (wrist) wrist.rotation.z = greeting.amount * Math.sin(greeting.wave * Math.PI * 6) * 0.22;
      lab.halo.rotation.z = time * 0.055;
      lab.particles.position.y = Math.sin(time * 0.25) * 0.2;
      lab.screens.forEach((screen, i) => { screen.position.y += Math.sin(time * 0.6 + i) * delta * 0.015; });
      if (!mobile) camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0.4 + target.x * 0.12, damping);
    }
    if (!paused) {
      robot.eyesMaterial.color.lerp(hovered || greeting.amount > 0.2 ? palette.cyan : palette.blue, damping);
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
      key.shadow.map?.dispose(); environment.dispose(); renderer.dispose(); canvas.remove();
      delete host.dataset['sceneReady'];
    },
  };
}