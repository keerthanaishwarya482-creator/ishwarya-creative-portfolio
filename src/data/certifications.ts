import textilePrinting from "@/assets/certificate-textile-printing.jpg.asset.json";
import hindiPrathamic from "@/assets/certificate-hindi-prathamic.jpg.asset.json";
import officeAutomation from "@/assets/certificate-office-automation.jpg.asset.json";
import graphicDesign from "@/assets/certificate-graphic-design.jpg.asset.json";
import aiDrivenSoftware from "@/assets/certificate-ai-driven-software-development.jpg.asset.json";

export type Certification = {
  title: string;
  issuer: string;
  issuedOn: string;
  fileUrl: string;
  imageUrl?: string;
  // "portrait" for tall document scans, "landscape" for wide ones.
  orientation?: "portrait" | "landscape";
};

// Add only certificates supplied by the portfolio owner.
export const certifications: Certification[] = [
  {
    title: "AI-Driven Software Development (30 hours)",
    issuer: "HCLTech | CareerCraft Academy — Bon Secours College for Women",
    issuedOn: "24 Aug – 18 Sep 2026",
    fileUrl: aiDrivenSoftware.url,
    imageUrl: aiDrivenSoftware.url,
    orientation: "landscape",
  },
  {
    title: "Textile Printing — Course Completion",
    issuer: "Bon Secours College for Women (Autonomous)",
    issuedOn: "April 2026",
    fileUrl: textilePrinting.url,
    imageUrl: textilePrinting.url,
    orientation: "landscape",
  },
  {
    title: "Certificate in Graphic Design (SUITS)",
    issuer: "Bharathidasan University — Institute for Entrepreneurship and Career Development",
    issuedOn: "Examination held in February 2020",
    fileUrl: graphicDesign.url,
    imageUrl: graphicDesign.url,
    orientation: "portrait",
  },
  {
    title: "Certificate in Office Automation (SUITS)",
    issuer: "Bharathidasan University — Institute for Entrepreneurship and Career Development",
    issuedOn: "Examination held in February 2019",
    fileUrl: officeAutomation.url,
    imageUrl: officeAutomation.url,
    orientation: "portrait",
  },
  {
    title: "Hindi Prathamic Examination",
    issuer: "Dakshina Bharat Hindi Prachar Sabha, Madras",
    issuedOn: "Examination held in February 2019",
    fileUrl: hindiPrathamic.url,
    imageUrl: hindiPrathamic.url,
    orientation: "portrait",
  },
];
