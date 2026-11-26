import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import portrait from "@/assets/ishwarya_portrait.png.asset.json";
import { Nav } from "@/components/portfolio/Nav";
import { Reveal } from "@/components/portfolio/Reveal";
import { profile, projects } from "@/data/profile";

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
  { group: "Frontend", items: ["HTML", "CSS", "JavaScript", "React"] },
  { group: "Backend", items: ["Python", "Flask", "Node.js", "Express"] },
  { group: "Database", items: ["MySQL", "MongoDB"] },
  { group: "Tools", items: ["Git", "GitHub", "VS Code"] },
];

const services = [
  { t: "Personal portfolio websites", d: "Thoughtful, personal sites that introduce you clearly and look good doing it." },
  { t: "Responsive website design", d: "Layouts that read comfortably on phones, tablets and desktops." },
  { t: "Landing pages", d: "Focused single pages for an idea, event or small product." },
  { t: "Basic frontend development", d: "Turning a design into clean HTML, CSS, JavaScript or React." },
  { t: "Simple web applications", d: "Small, practical tools with forms, data and a friendly interface." },
];

function SectionTitle({ n, title }: { n: string; title: string }) {
  return (
    <Reveal className="mb-14 flex items-baseline gap-6 border-b border-border pb-6">
      <span className="font-display text-sm italic text-primary">{n}</span>
      <h2 className="font-display text-5xl md:text-7xl">{title}</h2>
    </Reveal>
  );
}

function Index() {
  return (
    <div id="top" className="overflow-x-hidden">
      <Nav />
      <main>
        {/* HERO */}
        <section className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-6 pb-16 pt-32 md:grid-cols-12 md:px-10">
          <div className="md:col-span-7 enter">
            <h1 className="font-display text-[19vw] leading-[0.85] tracking-tight md:text-[6.5rem] lg:text-[8rem] xl:text-[8.5rem]">
              ISHWARYA<span className="block pl-[12%] italic text-primary">V</span>
            </h1>
            <div className="mt-8 space-y-1 font-display text-2xl italic text-foreground/90 md:text-3xl">
              <p className="drift">Designing ideas.</p>
              <p className="drift drift-delay pl-10">Building experiences.</p>
            </div>
            <p className="mt-8 max-w-md leading-relaxed text-muted-foreground">
              Hi, I'm Ishwarya V — a Computer Science student who enjoys creating beautiful, interactive, and meaningful digital experiences.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href="#projects" className="btn-gold">Explore My Work</a>
              <a href="#contact" className="btn-ghost">Let's Connect</a>
            </div>
          </div>
          <div className="relative md:col-span-5 enter enter-late">
            <div className="absolute -left-4 -top-4 h-full w-full border border-primary/40" aria-hidden="true" />
            <div className="relative overflow-hidden">
              <img src={portrait.url} alt="Portrait of Ishwarya V" className="portrait aspect-[4/5] w-full object-cover object-top" />
            </div>
            <p className="mt-4 text-right text-xs tracking-[0.3em] text-muted-foreground">TAMIL NADU, INDIA</p>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-28 md:px-10">
          <SectionTitle n="i." title="About" />
          <div className="grid gap-12 md:grid-cols-12">
            <Reveal className="md:col-span-7">
              <p className="font-display text-3xl leading-snug md:text-4xl">
                I'm drawn to the place where <em className="text-primary">technology</em> meets <em className="text-primary">design</em> — where a good idea becomes something people can actually use.
              </p>
            </Reveal>
            <Reveal delay={150} className="space-y-6 leading-relaxed text-muted-foreground md:col-span-5">
              <p>I'm studying B.Sc. Computer Science at Bon Secours College for Women. Most of my learning happens by building: small websites, practical tools and projects that solve real, everyday problems.</p>
              <p>I enjoy creative web design and frontend development, and I'm always picking up new technologies along the way. What I love most is turning a rough idea into an interactive website that feels clear and considered.</p>
              <dl className="grid grid-cols-2 gap-6 border-t border-border pt-6 text-sm">
                <div><dt className="text-primary">Studying</dt><dd className="text-foreground">B.Sc. Computer Science</dd></div>
                <div><dt className="text-primary">Based in</dt><dd className="text-foreground">Tamil Nadu, India</dd></div>
              </dl>
            </Reveal>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-28 md:px-10">
          <SectionTitle n="ii." title="Skills" />
          <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((s, i) => (
              <Reveal key={s.group} delay={i * 100} className="group h-full bg-background p-8 transition-colors duration-500 hover:bg-card">
                <p className="font-display text-sm italic text-primary">0{i + 1}</p>
                <h3 className="mt-2 font-display text-3xl">{s.group}</h3>
                <ul className="mt-8 space-y-3">
                  {s.items.map((it) => (
                    <li key={it} className="flex items-center gap-3 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1">
                      <span className="h-px w-4 bg-primary" aria-hidden="true" />{it}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">Tools I've learned and used in my projects — and still growing with.</p>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-28 md:px-10">
          <SectionTitle n="iii." title="Projects" />
          <div className="space-y-24">
            {projects.map((p, i) => (
              <Reveal key={p.title}>
                <article className={`project grid items-center gap-10 md:grid-cols-12 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                  <div className="md:col-span-7">
                    <div className="preview relative aspect-[16/10] overflow-hidden border border-border bg-card" role="img" aria-label={`Decorative preview for ${p.title}`}>
                      <div className="preview-inner absolute inset-0 flex flex-col justify-between p-8">
                        <span className="text-xs tracking-[0.3em] text-muted-foreground">{p.tone}</span>
                        <span className="font-display text-[7rem] leading-none text-primary/80 md:text-[10rem]">0{i + 1}</span>
                      </div>
                      <div className="preview-orb absolute -right-16 -top-16 h-64 w-64 rounded-full border border-primary/30" aria-hidden="true" />
                      <div className="preview-orb2 absolute right-10 bottom-10 h-24 w-24 rounded-full bg-primary/15" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="md:col-span-5">
                    <h3 className="font-display text-4xl leading-tight">{p.title}</h3>
                    <p className="mt-4 leading-relaxed text-muted-foreground">{p.description}</p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {p.stack.map((t) => <li key={t} className="border border-border px-3 py-1 text-xs tracking-wide text-foreground/80">{t}</li>)}
                    </ul>
                    {!p.liveUrl && <p className="mt-6 text-xs tracking-[0.2em] text-primary">SOURCE-CODE PROJECT</p>}
                    <div className="mt-4 flex flex-wrap gap-6 text-sm">
                      {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="link-line text-foreground">View Project ↗</a>}
                      {p.sourceUrl ? (
                        <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="link-line text-foreground">View Source Code ↗</a>
                      ) : (
                        <span className="text-muted-foreground">Source code link coming soon</span>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-28 md:px-10">
          <SectionTitle n="iv." title="Services" />
          <ul>
            {services.map((s, i) => (
              <Reveal key={s.t} delay={i * 60}>
                <li className="service group grid gap-2 border-b border-border py-8 md:grid-cols-12 md:items-baseline">
                  <span className="font-display text-sm italic text-primary md:col-span-1">0{i + 1}</span>
                  <h3 className="font-display text-3xl transition-transform duration-500 group-hover:translate-x-3 md:col-span-6 md:text-4xl">{s.t}</h3>
                  <p className="text-muted-foreground md:col-span-5">{s.d}</p>
                </li>
              </Reveal>
            ))}
          </ul>
        </section>

        <Contact />
      </main>
      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 border-t border-border px-6 py-10 text-sm text-muted-foreground md:px-10">
        <span>© {new Date().getFullYear()} Ishwarya V</span>
        <a href="#top" className="link-line">Back to top ↑</a>
      </footer>
    </div>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const canSend = Boolean(profile.email);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    const body = `${form.message}\n\n— ${form.name} (${form.email})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${form.name}`)}&body=${encodeURIComponent(body)}`;
  };
  const field = "w-full border-b border-border bg-transparent py-3 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary";
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-28 md:px-10">
      <SectionTitle n="v." title="Contact" />
      <div className="grid gap-16 md:grid-cols-12">
        <Reveal className="md:col-span-6">
          <p className="font-display text-4xl leading-tight md:text-5xl">Have an idea worth <em className="text-primary">building</em>? Let's talk.</p>
          <ul className="mt-10 space-y-3">
            {profile.email && <li><a className="link-line" href={`mailto:${profile.email}`}>{profile.email}</a></li>}
            {profile.github && <li><a className="link-line" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a></li>}
            {profile.linkedin && <li><a className="link-line" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></li>}
            {!profile.email && !profile.github && <li className="text-muted-foreground">Contact links will appear here soon.</li>}
          </ul>
        </Reveal>
        <Reveal delay={150} className="md:col-span-6">
          <form onSubmit={submit} className="space-y-8">
            <label className="block text-xs tracking-[0.2em] text-muted-foreground">NAME
              <input required className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="block text-xs tracking-[0.2em] text-muted-foreground">EMAIL
              <input required type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="block text-xs tracking-[0.2em] text-muted-foreground">MESSAGE
              <textarea required rows={4} className={`${field} resize-none`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <button type="submit" disabled={!canSend} className="btn-gold disabled:cursor-not-allowed disabled:opacity-50">Send</button>
            <p className="text-xs text-muted-foreground">
              {canSend ? "Send opens your email app with your message ready to go." : "The form will open your email app once an email address is added."}
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
