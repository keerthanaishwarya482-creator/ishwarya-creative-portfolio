import { Award, ArrowUpRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { certifications } from "@/data/certifications";
import { Reveal } from "./Reveal";
import { HoloPanel } from "./HoloPanel";

export function Certifications() {
  return (
    <section id="certifications" aria-labelledby="certifications-title" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
      <Reveal className="mb-12 max-w-2xl">
        <span className="badge">Certifications</span>
        <h2 id="certifications-title" className="mt-4 font-display text-4xl font-bold md:text-5xl">Learning milestones.</h2>
      </Reveal>
      {certifications.length === 0 ? (
        <Reveal className="flex items-center gap-5 border-y border-border py-8">
          <Award className="h-9 w-9 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-muted-foreground">Certificates coming soon.</p>
        </Reveal>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {certifications.map((certificate, index) => (
            <Reveal key={certificate.fileUrl} delay={(index % 2) * 80} className="h-full">
              <HoloPanel as="article" className="cert-panel flex h-full flex-col overflow-hidden">
                {certificate.imageUrl ? (
                  <div className="overflow-hidden border-b border-border bg-secondary">
                  <img
                    src={certificate.imageUrl}
                    alt={certificate.title}
                    loading="lazy"
                    className={`cert-image w-full object-contain p-4 ${
                      certificate.orientation === "landscape" ? "aspect-[4/3]" : "aspect-[3/4]"
                    }`}
                  />
                  </div>
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center border-b border-border bg-secondary">
                    <FileText className="h-16 w-16 text-primary" aria-hidden="true" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-sm text-primary">{certificate.issuer}</p>
                  <h3 className="mt-3 break-words font-display text-xl font-semibold">{certificate.title}</h3>
                  {certificate.issuedOn && <p className="mt-2 text-sm text-muted-foreground">{certificate.issuedOn}</p>}
                  <div className="mt-auto pt-6">
                    <Button asChild variant="outline">
                      <a href={certificate.fileUrl} target="_blank" rel="noopener noreferrer">View certificate <ArrowUpRight aria-hidden="true" /></a>
                    </Button>
                  </div>
                </div>
              </HoloPanel>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}