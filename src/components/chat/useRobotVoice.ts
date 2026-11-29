import { useCallback, useEffect, useRef, useState } from "react";
import { ROBOT_VOICE, selectRobotVoice } from "./robotVoice";

export function useRobotVoice() {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  const session = useRef(0);

  const stop = useCallback(() => {
    session.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: false }));
  }, []);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setSupported(true);
    const loadVoices = () => { voices.current = window.speechSynthesis.getVoices(); };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      stop();
    };
  }, [stop]);

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    stop();
    const currentSession = session.current;
    const selected = selectRobotVoice(voices.current.length ? voices.current : window.speechSynthesis.getVoices());
    const chunks = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((part) => part.trim()).filter(Boolean) ?? [text];
    chunks.forEach((chunk, index) => {
      const next = new SpeechSynthesisUtterance(chunk);
      if (selected) next.voice = selected;
      next.lang = selected?.lang ?? "en-IN";
      next.rate = ROBOT_VOICE.rate;
      next.pitch = ROBOT_VOICE.pitch;
      next.volume = ROBOT_VOICE.volume;
      if (index === 0) next.onstart = () => {
        if (session.current !== currentSession) return;
        setSpeaking(true);
        window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: true }));
      };
      next.onend = () => {
        if (session.current === currentSession && index === chunks.length - 1) {
          setSpeaking(false);
          window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: false }));
        }
      };
      next.onerror = () => {
        if (session.current !== currentSession) return;
        setSpeaking(false);
        window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: false }));
      };
      window.speechSynthesis.speak(next);
    });
  }, [stop]);

  return { supported, speaking, speak, stop };
}
