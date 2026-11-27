export type Certification = {
  title: string;
  issuer: string;
  issuedOn: string;
  fileUrl: string;
  imageUrl?: string;
};

// Add only certificates supplied by the portfolio owner.
export const certifications: Certification[] = [];