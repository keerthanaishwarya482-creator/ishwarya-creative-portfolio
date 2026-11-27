import { useRef, type ReactNode, type PointerEvent } from "react";

export function HoloPanel({ children, className = "", as = "div" }: { children: ReactNode; className?: string; as?: "div" | "article" }) {
  const ref = useRef<HTMLDivElement & HTMLElement>(null);
  const Tag = as;
  const move = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const bounds = el.getBoundingClientRect();
    el.style.setProperty("--tilt-x", `${((event.clientY - bounds.top) / bounds.height - 0.5) * -5}deg`);
    el.style.setProperty("--tilt-y", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 5}deg`);
  };
  const leave = () => { ref.current?.style.setProperty("--tilt-x", "0deg"); ref.current?.style.setProperty("--tilt-y", "0deg"); };
  return <Tag ref={ref} onPointerMove={move} onPointerLeave={leave} className={`holo-panel ${className}`}>{children}</Tag>;
}