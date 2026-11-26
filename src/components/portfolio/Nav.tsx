import { useEffect, useState } from "react";
import { profile } from "@/data/profile";

const links = ["About", "Skills", "Projects", "Services", "Contact"];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled || open ? "border-b border-border bg-background/90 backdrop-blur" : ""}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10" aria-label="Main">
        <a href="#top" className="font-display text-xl tracking-[0.2em] text-foreground">{profile.name}</a>
        <ul className="hidden gap-10 md:flex">
          {links.map((l) => (
            <li key={l}><a href={`#${l.toLowerCase()}`} className="link-line text-sm tracking-wide text-muted-foreground hover:text-foreground">{l}</a></li>
          ))}
        </ul>
        <button className="md:hidden text-sm tracking-widest text-foreground" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          {open ? "CLOSE" : "MENU"}
        </button>
      </nav>
      {open && (
        <ul id="mobile-menu" className="flex flex-col gap-6 px-6 pb-10 pt-4 md:hidden">
          {links.map((l, i) => (
            <li key={l} className="menu-item" style={{ animationDelay: `${i * 60}ms` }}>
              <a href={`#${l.toLowerCase()}`} onClick={() => setOpen(false)} className="font-display text-4xl text-foreground">{l}</a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
