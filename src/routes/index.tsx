import { createFileRoute, Link } from "@tanstack/react-router";
import { RobotHero } from "@/components/robot/RobotHero";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { ArrowUpRight, Code2, BriefcaseBusiness, Award } from "lucide-react";
export const Route = createFileRoute("/")({ head: () => pageHead("Ishwarya V — Creative developer portfolio", "Computer Science student creating beautiful, interactive websites, exploring freelancing and new technologies."), component: Index });
function Index() { return <><RobotHero>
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
              <Button asChild className="btn-primary h-auto"><Link to="/projects">Explore My Work →</Link></Button>
              <Button asChild variant="outline" className="btn-ghost h-auto"><Link to="/contact">Let's Connect</Link></Button>
              <Button asChild variant="outline" className="btn-ghost h-auto"><Link to="/technology">3D Demo ↗</Link></Button>
            </div>
          </div>
        </RobotHero>
<section className="home-destinations" aria-label="Explore portfolio">
<Link to="/projects" className="destination-link"><Code2 /><span><strong>Selected work</strong><small>Four practical projects</small></span><ArrowUpRight /></Link>
<Link to="/services" className="destination-link"><BriefcaseBusiness /><span><strong>Freelance interests</strong><small>Ideas worth building together</small></span><ArrowUpRight /></Link>
<Link to="/certifications" className="destination-link"><Award /><span><strong>Learning milestones</strong><small>Five original certificates</small></span><ArrowUpRight /></Link>
</section></>; }
