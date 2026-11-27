import { useEffect, useRef, useState } from "react";
import { Cpu, Maximize2, Minimize2, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Color, Group, WebGLRenderer } from "three";

export function TechnologyDemo() {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const running = useRef(true);
  const reset = useRef<(() => void) | null>(null);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState("loading");
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = async () => {
    const el = stage.current;
    if (!el) return;
    if (document.fullscreenElement) { await document.exitFullscreen().catch(() => {}); return; }
    if (fullscreen) { setFullscreen(false); return; }
    if (el.requestFullscreen) {
      try { await el.requestFullscreen(); return; } catch { /* Safari / restricted frame: use expanded overlay */ }
    }
    setFullscreen(true);
  };

  useEffect(() => {
    if (!fullscreen || document.fullscreenElement) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFullscreen(false); };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [fullscreen]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let teardown = () => {};

    async function init() {
      const THREE = await import("three");
      const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
      if (disposed || !element) return;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(5.8, 5.1, 7.5);
      let renderer: WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setStatus("unavailable");
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0, 0);
      element.appendChild(renderer.domElement);
      renderer.domElement.setAttribute("aria-label", "Interactive 3D processor and circuit network");
      renderer.domElement.setAttribute("role", "img");

      // Resolve the portfolio's CSS tokens through the browser, including OKLCH.
      const token = (name: string): Color => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d");
        if (!ctx) return new THREE.Color();
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        ctx.fillRect(0, 0, 1, 1);
        const data = ctx.getImageData(0, 0, 1, 1).data;
        return new THREE.Color().setRGB((data[0] ?? 0) / 255, (data[1] ?? 0) / 255, (data[2] ?? 0) / 255, THREE.SRGBColorSpace);
      };
      const primary = token("--primary");
      const glow = token("--glow");
      const foreground = token("--foreground");
      const dark = token("--secondary");
      const core = new THREE.Group();
      scene.add(core);
      const metal = new THREE.MeshStandardMaterial({ color: dark, metalness: 0.75, roughness: 0.3 });
      const silver = new THREE.MeshStandardMaterial({ color: foreground, metalness: 0.85, roughness: 0.25 });
      const blue = new THREE.MeshStandardMaterial({ color: primary, emissive: primary, emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3 });
      const teal = new THREE.MeshStandardMaterial({ color: glow, emissive: glow, emissiveIntensity: 0.7, metalness: 0.4, roughness: 0.25 });
      const lineMaterial = new THREE.LineBasicMaterial({ color: primary, transparent: true, opacity: 0.35 });
      const makeBox = (w: number, h: number, d: number, x: number, y: number, z: number, material: typeof metal, parent: Group = core) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
      };
      makeBox(2.1, 0.23, 2.1, 0, 0, 0, metal);
      makeBox(1.7, 0.15, 1.7, 0, 0.19, 0, silver);
      makeBox(1.47, 0.06, 1.47, 0, 0.3, 0, metal);
      for (let side = 0; side < 4; side++) {
        const pins = new THREE.Group();
        pins.rotation.y = side * Math.PI / 2;
        core.add(pins);
        for (let i = 0; i < 9; i++) {
          makeBox(0.075, 0.08, 0.33, (i - 4) * 0.19, -0.025, 1.17, silver, pins);
        }
      }
      const labelCanvas = document.createElement("canvas");
      labelCanvas.width = labelCanvas.height = 256;
      const ctx = labelCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = `#${foreground.getHexString(THREE.SRGBColorSpace)}`;
        ctx.textAlign = "center";
        ctx.font = "bold 72px sans-serif";
        ctx.fillText("IV", 128, 133);
        ctx.font = "18px sans-serif";
        ctx.fillText("CREATIVE CORE", 128, 177);
      }
      const texture = new THREE.CanvasTexture(labelCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const label = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
      label.rotation.x = -Math.PI / 2;
      label.position.y = 0.338;
      core.add(label);

      const pulses: { mesh: import("three").Mesh; points: import("three").Vector3[]; offset: number }[] = [];
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        const radius = i % 2 === 0 ? 3.2 : 2.8;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        makeBox(0.45, 0.2, 0.45, x, -0.05, z, metal);
        makeBox(0.28, 0.05, 0.28, x, 0.08, z, i % 2 ? teal : blue);
        const points = [new THREE.Vector3(Math.cos(angle) * 1.2, -0.12, Math.sin(angle) * 1.2), new THREE.Vector3(x * 0.72, -0.12, z * 0.72), new THREE.Vector3(x, -0.12, z * 0.72), new THREE.Vector3(x, -0.12, z)];
        core.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), lineMaterial));
        const pulse = makeBox(0.07, 0.07, 0.07, 0, 0, 0, i % 2 ? teal : blue);
        pulses.push({ mesh: pulse, points, offset: i / 8 });
      }
      for (const radius of [3.75, 4.05]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.008, 6, 120), new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.25 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.22;
        core.add(ring);
      }
      scene.add(new THREE.HemisphereLight(foreground, dark, 2));
      const key = new THREE.DirectionalLight(foreground, 4);
      key.position.set(3, 6, 2);
      scene.add(key);
      const rim = new THREE.PointLight(primary, 35);
      rim.position.set(-3, 3, -3);
      scene.add(rim);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.minPolarAngle = 0.3;
      controls.maxPolarAngle = Math.PI / 2.2;
      controls.autoRotateSpeed = 0.45;
      controls.saveState();
      reset.current = () => { controls.reset(); core.rotation.set(0, 0, 0); };
      const resize = () => {
        const { width, height } = element.getBoundingClientRect();
        camera.aspect = width / Math.max(height, 1);
        camera.position.set(5.8, 5.1, 7.5).multiplyScalar(width < 600 ? 1.3 : 1);
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        controls.saveState();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(element);
      resize();
      let visible = true;
      const intersection = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; });
      intersection.observe(element);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (reduced.matches) { running.current = false; setPaused(true); }
      const onMotion = () => { if (reduced.matches) { running.current = false; setPaused(true); } };
      reduced.addEventListener("change", onMotion);
      let time = 0;
      let previous = performance.now();
      renderer.setAnimationLoop(() => {
        const now = performance.now();
        const delta = Math.min((now - previous) / 1000, 0.05);
        previous = now;
        if (!visible || document.hidden) return;
        controls.autoRotate = running.current;
        controls.enableDamping = running.current;
        if (running.current) {
          time += delta;
          core.position.y = Math.sin(time * 0.7) * 0.09;
          for (const pulse of pulses) {
            const progress = ((time * 0.4 + pulse.offset) % 1) * 3;
            const index = Math.floor(progress);
            const from = pulse.points[index];
            const to = pulse.points[index + 1];
            if (from && to) pulse.mesh.position.copy(from).lerp(to, progress - index);
          }
        }
        controls.update();
        renderer.render(scene, camera);
      });
      setStatus("ready");
      teardown = () => {
        renderer.setAnimationLoop(null);
        observer.disconnect();
        intersection.disconnect();
        reduced.removeEventListener("change", onMotion);
        controls.dispose();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        texture.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        reset.current = null;
      };
    }
    void init().catch(() => { if (!disposed) setStatus("unavailable"); });
    return () => { disposed = true; teardown(); };
  }, []);

  return (
    <section id="technology" className="relative scroll-mt-24 border-y border-border py-12 md:py-16" aria-labelledby="technology-title">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-5 px-5 md:px-8">
        <div>
          <span className="badge"><Cpu size={12} />Technology</span>
          <h2 id="technology-title" className="mt-4 font-display text-3xl font-bold tracking-normal md:text-4xl">Ideas in another dimension.</h2>
        </div>
        <span className="flex items-center gap-2 text-xs text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-glow" />CREATIVE CORE / 01</span>
      </div>
      <div ref={stage} className={`technology-stage ${fullscreen ? "is-fullscreen" : ""}`}>
      <div ref={host} className="technology-scene mt-4" data-status={status}>
        {status !== "ready" && <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">{status === "loading" ? "Loading 3D…" : "3D is unavailable in this browser."}</div>}
      </div>
      <div className="technology-controls mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <span className="font-display text-sm text-muted-foreground">Code. Connect. Create.</span>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" disabled={status !== "ready"} aria-label={paused ? "Play animation" : "Pause animation"} title={paused ? "Play animation" : "Pause animation"} onClick={() => { running.current = paused; setPaused(!paused); }}>{paused ? <Play /> : <Pause />}</Button>
          <Button variant="outline" size="icon" disabled={status !== "ready"} aria-label="Reset 3D view" title="Reset 3D view" onClick={() => reset.current?.()}><RotateCcw /></Button>
          <Button variant="outline" size="icon" disabled={status !== "ready"} aria-label={fullscreen ? "Exit fullscreen" : "View fullscreen"} title={fullscreen ? "Exit fullscreen" : "View fullscreen"} onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize2 /> : <Maximize2 />}</Button>
        </div>
      </div>
      </div>
    </section>
  );
}