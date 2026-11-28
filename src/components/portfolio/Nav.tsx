import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
const links = [
  { label: "About", to: "/about" }, { label: "Skills", to: "/skills" },
  { label: "Projects", to: "/projects" }, { label: "Certifications", to: "/certifications" },
  { label: "Freelancing", to: "/services" }, { label: "Technology", to: "/technology" },
] as const;
export function Nav() {
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <nav aria-label="Main" className="site-nav">
      <Link to="/" onClick={() => setOpen(false)} className="shrink-0 font-display text-base font-bold">ISHWARYA<span className="text-primary"> V</span><span className="ml-2 text-xs text-muted-foreground">/</span></Link>
      <ul className="hidden items-center gap-5 xl:flex">{links.map((link) => <li key={link.to}><Link to={link.to} activeProps={{ className: "nav-link is-active" }} inactiveProps={{ className: "nav-link" }}>{link.label}</Link></li>)}</ul>
      <Button asChild variant="outline" className="ml-auto hidden sm:inline-flex xl:ml-0"><Link to="/contact" onClick={() => setOpen(false)}>Let’s connect <ArrowUpRight /></Link></Button>
      <Button variant="ghost" size="icon" className="xl:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button>
    </nav>
    {open && <nav id="mobile-menu" aria-label="Mobile" className="mobile-nav">{links.map((link) => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} activeProps={{ className: "is-active" }}>{link.label}<ArrowUpRight /></Link>)}<Link to="/contact" onClick={() => setOpen(false)}>Contact<ArrowUpRight /></Link></nav>}
  </header>;
}
