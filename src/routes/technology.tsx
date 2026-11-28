import { createFileRoute } from "@tanstack/react-router";
import { TechnologyDemo } from "@/components/portfolio/TechnologyDemo";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/technology")({ head: () => pageHead("Technology lab", "Explore Ishwarya’s interactive 3D processor with fullscreen viewing."), component: TechnologyPage });
function TechnologyPage() { return <div className="technology-page"><TechnologyDemo /></div>; }
