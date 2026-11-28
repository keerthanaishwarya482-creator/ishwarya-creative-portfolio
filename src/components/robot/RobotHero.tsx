import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bot, Hand, Pause, Play, X, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { useRobotVoice } from "@/components/chat/useRobotVoice";
import type { RobotSceneControls } from "./runtime";

const welcome = "Hello! Welcome to Ishwarya's Digital Portfolio.";

export function RobotHero({ children }: { children: ReactNode }) {
  const voice = useRobotVoice();
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef<RobotSceneControls | null>(null);
  const dismissed = useRef(false);
  const [message, setMessage] = useState(welcome);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPaused(reduced.matches);
    const onReduced = () => { if (reduced.matches) setPaused(true); };
    reduced.addEventListener("change", onReduced);
    void import("./runtime").then(({ mountRobotScene }) => {
      if (cancelled) return;
      controls.current = mountRobotScene(el, {
        ready: () => setStatus("ready"),
        greeting: () => { dismissed.current = false; setMessage("Hi! I'm your virtual companion. Let me introduce you to Ishwarya's work."); },
        error: () => { setStatus("unavailable"); controls.current?.dispose(); controls.current = null; },
      });
    }).catch(() => { if (!cancelled) setStatus("unavailable"); });
    const seen = new Set<string>();
    const respond = (event: Event) => {
      if (dismissed.current || !(event.target instanceof Element)) return;
      const section = event.target.closest("#skills, #projects, #contact");
      if (!section || seen.has(section.id)) return;
      seen.add(section.id);
      if (section.id === "skills") setMessage("Discover the technologies and tools used.");
      if (section.id === "projects") setMessage("Explore these creative development projects.");
      if (section.id === "contact") setMessage("Let's connect and create something amazing!");
    };
    const contact = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest('a[href="#contact"]')) { dismissed.current = false; setMessage("Let's connect and create something amazing!"); }
    };
    document.addEventListener("pointerover", respond);
    document.addEventListener("focusin", respond);
    document.addEventListener("click", contact);
    return () => {
      cancelled = true; controls.current?.dispose(); controls.current = null;
      reduced.removeEventListener("change", onReduced);
      document.removeEventListener("pointerover", respond);
      document.removeEventListener("focusin", respond);
      document.removeEventListener("click", contact);
    };
  }, []);

  return (
    <section className="robot-hero" aria-label="Ishwarya V portfolio">
      <div ref={host} className="robot-stage" data-status={status}>
        {status !== "ready" && <div className="robot-fallback"><Bot className="h-20 w-20 text-primary" /><span className="mt-5 text-sm text-muted-foreground">{status === "loading" ? "Initializing the laboratory…" : "Welcome to Ishwarya's digital portfolio."}</span></div>}
      </div>
      <div className="hero-copy px-5 md:px-8">{children}</div>
      <div className="robot-toolbar">
        <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-glow" />IV / COMPANION</span>
        {voice.supported && <Button variant="outline" size="icon" aria-label={voice.speaking ? "Stop robot speech" : "Hear robot speak"} title={voice.speaking ? "Stop robot speech" : "Hear robot speak"} onClick={() => { if (voice.speaking) voice.stop(); else { controls.current?.greet(); voice.speak("Hello. Welcome to Ishwarya’s digital portfolio. Explore her projects, discover her skills, or connect about a freelance idea."); } }}>{voice.speaking ? <VolumeX /> : <Volume2 />}</Button>}
        <Button variant="outline" size="icon" aria-label="Greet robot" title="Greet robot" disabled={status !== "ready"} onClick={() => controls.current?.greet()}><Hand /></Button>
        <Button variant="outline" size="icon" aria-label={paused ? "Play robot animation" : "Pause robot animation"} title={paused ? "Play robot animation" : "Pause robot animation"} disabled={status !== "ready"} onClick={() => { controls.current?.setPaused(!paused); setPaused(!paused); }}>{paused ? <Play /> : <Pause />}</Button>
      </div>
      {message && <aside className="companion-message" aria-label="Robot companion message">
        <Bot className="mt-1 h-5 w-5 shrink-0 text-glow" />
        <div className="min-w-0 flex-1"><span className="text-xs font-semibold text-primary">IV / COMPANION</span><p className="mt-1 text-sm leading-relaxed" role="status">{message}</p></div>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Dismiss robot message" title="Dismiss message" onClick={() => { dismissed.current = true; setMessage(""); voice.stop(); }}><X /></Button>
      </aside>}
      <Link to="/about" className="hero-scroll text-xs text-muted-foreground">MEET ISHWARYA <span className="ml-3 text-primary">↗</span></Link>
    </section>
  );
}