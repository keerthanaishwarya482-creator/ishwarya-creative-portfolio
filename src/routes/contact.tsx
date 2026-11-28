import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/portfolio/PortfolioPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/contact")({ head: () => pageHead("Contact", "Contact Ishwarya V about a project or opportunity by email or a secure message."), component: ContactPage });
