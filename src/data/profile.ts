// Edit this file to update your personal links.
// Leave a value as "" if you don't have it yet — the site hides or labels it.
export const profile = {
  name: "ISHWARYA V",
  email: "keerthanaishwarya481@gmail.com", // enables the contact form
  github: "https://github.com/keerthanaishwarya482-creator",
  linkedin: "https://www.linkedin.com/in/ishwarya-venkatesh-708b7a392",
};

export type Project = {
  title: string;
  description: string;
  stack: string[];
  liveUrl: string; // "" = no live website (source-code project)
  sourceUrl: string; // "" = repository link not added yet
  category: string;
};

export const projects: Project[] = [
  { title: "MetalWise", description: "A precious-metals education and information platform covering gold, silver and platinum — purity, market information and financial learning in one place.", stack: ["HTML", "CSS", "JavaScript"], liveUrl: "", sourceUrl: "", category: "Education" },
  { title: "Student Achievement Management System", description: "A system for recording and managing student achievements across academic, technical, sports and cultural categories.", stack: ["Python", "Flask", "MySQL"], liveUrl: "", sourceUrl: "", category: "Management" },
  { title: "Health and Lifestyle Management System", description: "A project for recording daily habits and understanding a healthier lifestyle over time.", stack: ["HTML", "CSS", "JavaScript"], liveUrl: "", sourceUrl: "", category: "Health" },
  { title: "Micro-Budgeting Tool", description: "A budgeting application that helps small businesses keep track of income, expenses and balances.", stack: ["React", "Node.js", "Express", "MongoDB"], liveUrl: "", sourceUrl: "", category: "Finance" },
  { title: "Second-Hand Goods Management System", description: "A project for listing, organising and managing second-hand goods.", stack: ["Python", "Flask", "MySQL"], liveUrl: "", sourceUrl: "", category: "Marketplace" },
];
