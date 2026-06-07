import type { MinimalPortfolioContent } from "./schema";

export const minimalPortfolioDefault: MinimalPortfolioContent = {
  hero: {
    name: "Your Name",
    tagline: "Designer & developer based in Brooklyn.",
    avatar: "",
  },
  about: {
    heading: "About",
    body: "Tell visitors about yourself, your work, and what you're looking for next. Keep it short — a paragraph or two is plenty.",
  },
  projects: {
    heading: "Selected work",
    items: [
      {
        title: "Project One",
        description: "A short description of what this project is and what you contributed.",
        link: "",
        image: "",
      },
      {
        title: "Project Two",
        description: "Another short description. You can add as many projects as you want.",
        link: "",
        image: "",
      },
    ],
  },
  contact: {
    heading: "Get in touch",
    email: "hello@example.com",
    twitter: "",
    github: "",
    linkedin: "",
  },
};
