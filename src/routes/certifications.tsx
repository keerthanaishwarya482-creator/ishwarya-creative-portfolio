import { createFileRoute } from "@tanstack/react-router";
import { Certifications } from "@/components/portfolio/Certifications";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/certifications")({ head: () => pageHead("Certifications", "View Ishwarya V’s five original certificates as readable images."), component: Certifications });
