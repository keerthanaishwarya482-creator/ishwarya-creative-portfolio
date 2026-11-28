import { useEffect, useRef, useState } from "react";

export function useRobotVoice() {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    setSupported("speechSynthesis" in window);
    return () => {
      if (!utterance.current) return;
      utterance.current.onend = null;
      utterance.current.onerror = null;
      window.speechSynthesis?.cancel();
      window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: false }));
    };
  }, []);
  const stop = () => {
    window.speechSynthesis?.cancel(); setSpeaking(false);
    window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: false }));
  };
  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    stop();
    const next = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en"));
    if (voice) next.voice = voice;
    next.lang = voice?.lang ?? "en-IN"; next.rate = 0.94; next.pitch = 0.85; next.volume = 0.8;
    next.onstart = () => { setSpeaking(true); window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: true })); };
    next.onend = next.onerror = () => { setSpeaking(false); window.dispatchEvent(new CustomEvent("portfolio:speaking", { detail: false })); };
    utterance.current = next;
    window.speechSynthesis.speak(next);
  };
  return { supported, speaking, speak, stop };
}
