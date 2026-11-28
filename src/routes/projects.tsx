import { createFileRoute } from "@tanstack/react-router";
import { ProjectsPage } from "@/components/portfolio/PortfolioPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/projects")({ head: () => pageHead("Projects", "Explore four practical web development projects by Ishwarya V."), component: ProjectsPage });
