import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Github, Linkedin } from "lucide-react";
import { profile } from "@/data/profile";
export function Footer() {
  return <footer className="site-footer"><span className="text-sm text-muted-foreground">© {new Date().getFullYear()} Ishwarya V</span><div className="flex items-center gap-5"><Link to="/contact" className="flex items-center gap-1 text-sm hover:text-primary">Let’s build something <ArrowUpRight size={14} /></Link><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub" className="hover:text-primary"><Github size={18} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn" className="hover:text-primary"><Linkedin size={18} /></a></div></footer>;
}
