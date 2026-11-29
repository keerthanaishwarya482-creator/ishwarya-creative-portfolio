import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Bot, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { useRobotVoice } from "@/components/chat/useRobotVoice";
import { ROBOT_INTRODUCTION } from "@/data/robot";
import type { RobotSceneControls } from "./runtime";

const welcome = "Meet IV, Ishwarya’s fifth project. Play the introduction to hear her story.";

export function RobotHero({ children }: { children: ReactNode }) {
  const voice = useRobotVoice();
  const host = useRef<HTMLDivElement>(null);
  const controls = useRef<RobotSceneControls | null>(null);
  const dismissed = useRef(false);
  const [message, setMessage] = useState(welcome);
  const [status, setStatus] = useState("loading");

  const playIntroduction = useCallback(() => {
    dismissed.current = false;
    setMessage("IV is introducing Ishwarya. You can stop the voice at any time.");
    voice.speak(ROBOT_INTRODUCTION);
  }, [voice.speak]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    void import("./runtime").then(({ mountRobotScene }) => {
      if (cancelled) return;
      controls.current = mountRobotScene(el, {
        ready: () => setStatus("ready"),
        greeting: playIntroduction,
        error: () => { setStatus("unavailable"); controls.current?.dispose(); controls.current = null; },
      });
    }).catch(() => { if (!cancelled) setStatus("unavailable"); });
    return () => {
      cancelled = true;
      controls.current?.dispose();
      controls.current = null;
    };
  }, [playIntroduction]);

  return (
    <section className="robot-hero" aria-label="Ishwarya V portfolio">
      <div ref={host} className="robot-stage" data-status={status}>
        {status !== "ready" && <div className="robot-fallback"><Bot className="h-20 w-20 text-primary" /><span className="mt-5 text-sm text-muted-foreground">{status === "loading" ? "Preparing the realistic 3D robot…" : "Welcome to Ishwarya's digital portfolio."}</span></div>}
      </div>
      <div className="hero-copy px-5 md:px-8">{children}</div>
      <div className="robot-toolbar">
        <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-glow" />IV / REALISTIC 3D</span>
        {voice.supported && <Button variant="outline" className="voice-intro-button" aria-label={voice.speaking ? "Stop robot introduction" : "Play robot introduction"} title={voice.speaking ? "Stop introduction" : "Hear the full spoken introduction"} onClick={() => { if (voice.speaking) voice.stop(); else playIntroduction(); }}>{voice.speaking ? <VolumeX /> : <Volume2 />}<span>{voice.speaking ? "Stop introduction" : "Play introduction"}</span></Button>}
      </div>
      {message && <aside className="companion-message" aria-label="Robot companion message">
        <Bot className="mt-1 h-5 w-5 shrink-0 text-glow" />
        <div className="min-w-0 flex-1"><span className="text-xs font-semibold text-primary">IV / COMPANION</span><p className="mt-1 text-sm leading-relaxed" role="status">{voice.speaking ? "Speaking Ishwarya’s introduction…" : message}</p><details className="voice-transcript"><summary>Read transcript</summary><p>{ROBOT_INTRODUCTION}</p></details></div>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Dismiss robot message" title="Dismiss message" onClick={() => { dismissed.current = true; setMessage(""); voice.stop(); }}><X /></Button>
      </aside>}
      <Link to="/about" className="hero-scroll text-xs text-muted-foreground">MEET ISHWARYA <span className="ml-3 text-primary">↗</span></Link>
    </section>
  );
}
