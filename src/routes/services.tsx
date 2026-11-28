import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "@/components/portfolio/PortfolioPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/services")({ head: () => pageHead("Freelancing", "Explore Ishwarya’s freelance interests in website design and practical web applications."), component: ServicesPage });
