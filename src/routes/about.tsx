import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/portfolio/PortfolioPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/about")({ head: () => pageHead("About", "Meet Ishwarya V, a Computer Science student interested in creative websites and freelancing."), component: AboutPage });
