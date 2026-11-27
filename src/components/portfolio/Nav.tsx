import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const links = ["About", "Skills", "Projects", "Certifications", "Services", "Contact"];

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
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav aria-label="Main" className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-5 py-3 transition-all duration-500 ${scrolled || open ? "border-border bg-background/70 backdrop-blur-xl" : "border-transparent"}`}>
        <a href="#top" className="font-display text-base font-bold tracking-tight">ISHWARYA<span className="text-gradient"> V</span></a>
        <ul className="hidden gap-5 lg:flex">
          {links.map((l) => (
            <li key={l}><a href={`#${l.toLowerCase()}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{l}</a></li>
          ))}
        </ul>
        <div className="hidden lg:block"><a href="#contact" className="btn-primary !py-2 !text-sm">Let's talk</a></div>
        <Button variant="ghost" size="icon" className="flex flex-col gap-1.5 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          <span className={`h-px w-5 bg-foreground transition-transform duration-300 ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
          <span className={`h-px w-5 bg-foreground transition-transform duration-300 ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
        </Button>
      </nav>
      {open && (
        <ul id="mobile-menu" className="mx-auto mt-2 flex max-w-6xl flex-col gap-1 rounded-3xl border border-border bg-background/90 p-4 backdrop-blur-xl lg:hidden">
          {links.map((l, i) => (
            <li key={l} className="menu-item" style={{ animationDelay: `${i * 50}ms` }}>
              <a href={`#${l.toLowerCase()}`} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 font-display text-2xl font-semibold hover:bg-secondary">{l}</a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
