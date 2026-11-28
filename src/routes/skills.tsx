import { createFileRoute } from "@tanstack/react-router";
import { SkillsPage } from "@/components/portfolio/PortfolioPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/skills")({ head: () => pageHead("Skills", "The frontend, backend, database and development tools used in Ishwarya’s projects."), component: SkillsPage });
