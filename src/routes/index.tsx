import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { sendContactMessage } from "@/lib/contact.functions";
import { contactSchema } from "@/lib/contact.schema";
import portrait from "@/assets/ishwarya_portrait.png.asset.json";
import { Nav } from "@/components/portfolio/Nav";
import { Reveal } from "@/components/portfolio/Reveal";
import { Certifications } from "@/components/portfolio/Certifications";
import { TechnologyDemo } from "@/components/portfolio/TechnologyDemo";
import { RobotHero } from "@/components/robot/RobotHero";
import { HoloPanel } from "@/components/portfolio/HoloPanel";
import { profile, projects } from "@/data/profile";
import { Code2, Database, Server, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

const gh = profile.github;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ishwarya V — Designing ideas, building experiences" },
      { name: "description", content: "Portfolio of Ishwarya V, a B.Sc. Computer Science student from Tamil Nadu who builds beautiful, interactive websites." },
      { property: "og:title", content: "Ishwarya V — Portfolio" },
      { property: "og:description", content: "Computer Science student creating beautiful, interactive and meaningful digital experiences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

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
    <Reveal className="mb-12 max-w-2xl">
      <span className="badge">{label}</span>
      <h2 className="mt-4 font-display text-4xl font-bold md:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-muted-foreground">{sub}</p>}
    </Reveal>
  );
}

const wrap = "mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8";

function Index() {
  return (
    <div id="top" className="relative overflow-x-hidden">
      <div className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[900px]" aria-hidden="true" />
      <div className="aura pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 opacity-60" aria-hidden="true" />
      <Nav />
      <main className="relative">
        {/* HERO */}
        <RobotHero>
          <div className="enter hero-introduction min-w-0">
            <span className="badge"><span className="h-1.5 w-1.5 rounded-full bg-primary" />Open to opportunities</span>
            <h1 className="hero-name mt-6 whitespace-nowrap font-extrabold leading-none">
              ISHWARYA <span className="text-gradient">V</span>
            </h1>
            <div className="mt-6 space-y-1 font-display text-2xl font-semibold md:text-3xl">
              <p className="drift text-foreground">Designing ideas.</p>
              <p className="drift drift-delay text-muted-foreground">Building experiences.</p>
            </div>
            <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
              Hi, I'm Ishwarya V — a Computer Science student who enjoys creating beautiful, interactive, and meaningful digital experiences.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild className="btn-primary h-auto"><a href="#projects">Explore My Work →</a></Button>
              <Button asChild variant="outline" className="btn-ghost h-auto"><a href="#contact">Let's Connect</a></Button>
              <Button asChild variant="outline" className="btn-ghost h-auto"><a href="#technology">3D Demo ↗</a></Button>
            </div>
          </div>
        </RobotHero>

        {/* ABOUT */}
        <section id="about" className={`${wrap} about-lab`}>
          <div className="about-shapes" aria-hidden="true"><span /><span /><span /></div>
          <SectionTitle label="About" title="Where technology meets design." />
          <div className="grid gap-8 md:grid-cols-12">
            <Reveal className="relative mx-auto w-full max-w-xs md:col-span-4 md:max-w-none">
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
            <Reveal delay={80} className="holo-panel p-8 md:col-span-5">
              <div className="space-y-5 leading-relaxed text-muted-foreground">
                <p>I'm studying B.Sc. Computer Science at Bon Secours College for Women. Most of my learning happens by building: small websites, practical tools and projects that solve real, everyday problems.</p>
                <p>I enjoy creative web design and frontend development, and I'm always picking up new technologies along the way. What I love most is turning a rough idea into an interactive website that feels clear and considered.</p>
              </div>
            </Reveal>
            <Reveal delay={160} className="grid gap-5 md:col-span-3">
              <div className="holo-panel p-6"><p className="text-xs uppercase tracking-wider text-muted-foreground">Studying</p><p className="mt-2 font-display text-xl font-semibold">B.Sc. Computer Science</p></div>
              <div className="holo-panel p-6"><p className="text-xs uppercase tracking-wider text-muted-foreground">Projects built</p><p className="mt-2 font-display text-3xl font-bold text-gradient">{projects.length}+</p></div>
            </Reveal>
          </div>
        </section>

        <TechnologyDemo />

        {/* SKILLS */}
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

        {/* PROJECTS */}
        <section id="projects" className={wrap}>
          <SectionTitle label="Projects" title="Selected work." sub="Practical projects built while learning — each one solving a real problem." />
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((p, i) => {
                            const src = p.sourceUrl || gh;
              return (
                <Reveal key={p.title} delay={(i % 3) * 80} className="h-full">
                  <HoloPanel as="article" className="group flex h-full flex-col overflow-hidden">
                    <div className={`relative overflow-hidden border-b border-border h-40`} aria-hidden="true">
                      <div className="bg-grid absolute inset-0 opacity-70" />
                      <div className="aura absolute -right-10 -top-10 h-48 w-48 transition-transform duration-700 group-hover:scale-125" />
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

        <Certifications />

        {/* SERVICES */}
        <section id="services" className={wrap}>
          <SectionTitle label="Services" title="How I can help." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.t} delay={(i % 3) * 80} className="h-full">
                <div className="glow-card h-full p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-semibold text-primary">0{i + 1}</span>
                  <h3 className="mt-5 font-display text-lg font-semibold">{s.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <Contact />
      </main>
      <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 border-t border-border px-5 py-10 text-sm text-muted-foreground md:px-8">
        <span>© {new Date().getFullYear()} Ishwarya V</span>
        <span className="flex gap-6"><Link to="/login" className="opacity-60 hover:text-foreground hover:opacity-100">Admin</Link><a href="#top" className="hover:text-foreground">Back to top ↑</a></span>
      </footer>
    </div>
  );
}

function Contact() {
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
    { k: "Phone", v: "+91 88385 16010", href: `tel:${profile.phone}` },
    { k: "WhatsApp", v: "Chat on WhatsApp", href: `https://wa.me/918838516010?text=${encodeURIComponent("Hi Ishwarya! I came across your portfolio and would love to connect.")}` },
    { k: "GitHub", v: "keerthanaishwarya482-creator", href: profile.github },
    { k: "LinkedIn", v: "ishwarya-venkatesh", href: profile.linkedin },
  ];
  return (
    <section id="contact" className={wrap}>
      <div className="contact-terminal relative overflow-hidden border-y border-border p-6 md:p-12">
        <div className="contact-network pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative grid gap-12 md:grid-cols-2">
          <Reveal>
            <span className="badge">Contact</span>
            <h2 className="mt-4 font-display text-4xl font-bold md:text-5xl">Have an idea worth <span className="text-gradient">building</span>?</h2>
            <p className="mt-4 text-muted-foreground">I'd love to hear about it. Send a message or reach out directly.</p>
            <ul className="mt-8 space-y-3">
              {links.map((l) => (
                <li key={l.k}>
                  <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface px-4 py-3 transition-colors hover:border-primary/50">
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
