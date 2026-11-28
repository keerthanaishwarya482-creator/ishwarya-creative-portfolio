import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { sendContactMessage } from "@/lib/contact.functions";
import { contactSchema } from "@/lib/contact.schema";
import portrait from "@/assets/ishwarya_portrait.png.asset.json";
import { Reveal } from "@/components/portfolio/Reveal";
import { HoloPanel } from "@/components/portfolio/HoloPanel";
import { profile, projects } from "@/data/profile";
import { Code2, Database, Server, Wrench, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
const gh = profile.github;
const skills = [
  { group: "Frontend", icon: Code2, items: ["HTML", "CSS", "JavaScript", "React"] },
  { group: "Backend", icon: Server, items: ["Python", "Flask", "Node.js", "Express"] },
  { group: "Database", icon: Database, items: ["MySQL", "MongoDB"] },
  { group: "Tools", icon: Wrench, items: ["Git", "GitHub", "VS Code"] },
];

const services = [
  { t: "Personal portfolio websites", d: "Thoughtful, personal sites that introduce you clearly and look good doing it." },
  { t: "Responsive website design", d: "Layouts that read comfortably on phones, tablets and desktops." },
  { t: "Landing pages", d: "Focused single pages for an idea, event or small product." },
  { t: "Basic frontend development", d: "Turning a design into clean HTML, CSS, JavaScript or React." },
  { t: "Simple web applications", d: "Small, practical tools with forms, data and a friendly interface." },
];

function SectionTitle({ label, title, sub }: { label: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-7 max-w-2xl">
      <span className="badge">{label}</span>
      <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">{title}</h1>
      {sub && <p className="mt-4 text-muted-foreground">{sub}</p>}
    </Reveal>
  );
}

const wrap = "page-content";


export function AboutPage() { return (
<section id="about" className={`${wrap} about-lab`}>
          <div className="about-shapes" aria-hidden="true"><span /><span /><span /></div>
          <SectionTitle label="About" title="Where technology meets design." />
          <div className="grid gap-6 md:grid-cols-12">
            <Reveal className="relative mx-auto w-full max-w-xs md:col-span-3 md:max-w-none">
              <div className="portrait-frame relative">
                <div className="overflow-hidden rounded-[calc(2rem-1px)] bg-card">
                  <img src={portrait.url} alt="Portrait of Ishwarya V" className="portrait aspect-[4/5] w-full object-cover object-top" />
                </div>
              </div>
              <div className="glow-card absolute -bottom-5 -left-3 w-max px-4 py-3 text-sm backdrop-blur">
                <p className="text-xs text-muted-foreground">Based in</p>
                <p className="font-semibold">Tamil Nadu, India</p>
              </div>
            </Reveal>
            <Reveal delay={80} className="p-2 md:col-span-6">
              <div className="space-y-5 leading-relaxed text-muted-foreground">
                <p>I'm studying B.Sc. Computer Science at Bon Secours College for Women. Most of my learning happens by building: small websites, practical tools and projects that solve real, everyday problems.</p>
                <p>I enjoy creative web design and frontend development, and I'm always picking up new technologies along the way. What I love most is turning a rough idea into an interactive website that feels clear and considered.</p>
              <p>I'm also interested in freelancing — creating personal portfolios, responsive websites and practical digital tools while continuing to grow through real projects.</p>
                <Button asChild variant="outline"><Link to="/services">Freelance interests <ArrowUpRight /></Link></Button>
              </div>
            </Reveal>
            <Reveal delay={160} className="grid gap-5 md:col-span-3">
              <div className="holo-panel p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">Studying</p><p className="mt-2 font-display text-xl font-semibold">B.Sc. Computer Science</p></div>
              <div className="holo-panel p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">Projects built</p><p className="mt-2 font-display text-3xl font-bold text-gradient">{projects.length}</p></div>
            </Reveal>
          </div>
        </section>
); }

export function SkillsPage() { return (
<section id="skills" className={wrap}>
          <SectionTitle label="Skills" title="My toolkit." sub="Tools I've learned and used in my projects — and still growing with." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((s, i) => (
              <Reveal key={s.group} delay={i * 80} className="h-full">
                <HoloPanel className="h-full p-6">
                  <s.icon className="mb-5 h-7 w-7 text-primary" aria-hidden="true" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold">{s.group}</h3>
                    <span className="text-xs text-muted-foreground">0{i + 1}</span>
                  </div>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {s.items.map((it) => <li key={it} className="pill">{it}</li>)}
                  </ul>
                </HoloPanel>
              </Reveal>
            ))}
          </div>
        </section>
); }

export function ProjectsPage() { return (
<section id="projects" className={wrap}>
          <SectionTitle label="Projects" title="Selected work." sub="Practical projects built while learning — each one solving a real problem." />
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((p, i) => {
                            const src = p.sourceUrl || gh;
              return (
                <Reveal key={p.title} delay={(i % 3) * 80} className="h-full">
                  <HoloPanel as="article" className="group flex h-full flex-col overflow-hidden">
                    <div className={`relative overflow-hidden border-b border-border h-24`} aria-hidden="true">
                      <div className="bg-grid absolute inset-0 opacity-70" />
                      <Code2 className="absolute right-6 top-6 h-12 w-12 text-primary/40 transition-transform duration-500 group-hover:-rotate-12" />
                      <span className="absolute bottom-3 left-5 font-display text-6xl font-extrabold text-foreground/10">0{i + 1}</span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <span className="badge self-start">{p.category}</span>
                      <h3 className="mt-4 font-display text-xl font-semibold leading-snug">{p.title}</h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {p.stack.map((t) => <li key={t} className="pill">{t}</li>)}
                      </ul>
                      <div className="mt-6 flex flex-wrap gap-4 border-t border-border pt-4 text-sm font-medium">
                        {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="hover:text-primary">Live ↗</a>}
                        <a href={src} target="_blank" rel="noreferrer" className="text-muted-foreground transition-colors hover:text-primary">
                          {p.sourceUrl ? "Source code ↗" : "View on GitHub ↗"}
                        </a>
                      </div>
                    </div>
                  </HoloPanel>
                </Reveal>
              );
            })}
          </div>
        </section>
); }

export function ServicesPage() { return (
<section id="services" className={wrap}>
          <SectionTitle label="Services" title="Open to freelance possibilities." sub="I’m interested in creating thoughtful websites and practical tools. Here are the kinds of projects I’d love to explore." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.t} delay={(i % 3) * 80} className="h-full">
                <HoloPanel className="h-full p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-semibold text-primary">0{i + 1}</span>
                  <h3 className="mt-5 font-display text-lg font-semibold">{s.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
                </HoloPanel>
              </Reveal>
            ))}
          </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"><p className="text-muted-foreground">Have a small project in mind?</p><Button asChild><Link to="/contact">Let’s discuss it <ArrowUpRight /></Link></Button></div></section>
); }

export function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const send = useServerFn(sendContactMessage);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Please check the form"); return; }
    setSending(true);
    try {
      const res = await send({ data: parsed.data });
      if (!res.ok) throw new Error();
      toast.success("Message sent!", { description: "Thanks for reaching out — I'll get back to you soon." });
      setForm({ name: "", email: "", message: "" });
    } catch {
      toast.error("Couldn't send your message", { description: `Please try again or email me at ${profile.email}.` });
    } finally {
      setSending(false);
    }
  };
  const links = [
    { k: "Email", v: profile.email, href: `mailto:${profile.email}` },
    { k: "GitHub", v: "keerthanaishwarya482-creator", href: profile.github },
    { k: "LinkedIn", v: "ishwarya-venkatesh", href: profile.linkedin },
  ];
  return (
    <section id="contact" className={wrap}>
      <div className="contact-terminal relative overflow-hidden border-y border-border p-5 md:p-7">
        <div className="contact-network pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative grid gap-7 md:grid-cols-2">
          <Reveal>
            <span className="badge">Contact</span>
            <h1 className="mt-4 font-display text-3xl font-bold md:text-4xl">Have an idea worth <span className="text-gradient">building</span>?</h1>
            <p className="mt-4 text-muted-foreground">I'd love to hear about it. Send a message or reach out directly.</p>
            <ul className="mt-8 space-y-3">
              {links.map((l) => (
                <li key={l.k}>
                  <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-primary/50">
                    <span className="min-w-0"><span className="block text-xs text-muted-foreground">{l.k}</span><span className="block truncate text-sm font-medium">{l.v}</span></span>
                    <span className="text-muted-foreground">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <form onSubmit={submit} className="space-y-4">
              <label className="block text-sm text-muted-foreground">Name
                <input required maxLength={100} className="field mt-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="block text-sm text-muted-foreground">Email
                <input required maxLength={255} type="email" className="field mt-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </label>
              <label className="block text-sm text-muted-foreground">Message
                <textarea required maxLength={2000} rows={5} className="field mt-2 resize-none" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </label>
              <Button type="submit" disabled={sending} className="btn-primary h-auto w-full justify-center disabled:opacity-60">{sending ? "Sending…" : "Send message"}</Button>
              <p className="text-center text-xs text-muted-foreground">Prefer email? <a href={`mailto:${profile.email}`} className="text-foreground underline-offset-4 hover:underline">Write to me directly</a>.</p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}