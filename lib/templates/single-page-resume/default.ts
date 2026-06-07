import type { SinglePageResumeContent } from "./schema";

export const singlePageResumeDefault: SinglePageResumeContent = {
  name: "Your Name",
  headline: "Software engineer · Brooklyn, NY",
  bio: "I build things on the web. Previously at $COMPANY, now exploring what's next.",
  experience: {
    heading: "Experience",
    jobs: [
      {
        company: "Acme",
        role: "Senior engineer",
        period: "2022 – Present",
        summary: "Led the rebuild of the customer-facing dashboard. Mentored two junior engineers.",
      },
      {
        company: "Globex",
        role: "Engineer",
        period: "2019 – 2022",
        summary: "Shipped the v2 API, owned migrations off the legacy monolith.",
      },
    ],
  },
  links: {
    heading: "Links",
    items: [
      { label: "Email", href: "mailto:you@example.com" },
      { label: "GitHub", href: "" },
      { label: "LinkedIn", href: "" },
    ],
  },
};
