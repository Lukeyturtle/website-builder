import type { GalleryGridContent } from "./schema";

export const galleryGridDefault: GalleryGridContent = {
  header: {
    title: "Field Notes",
    subtitle: "Photographs from 2024",
  },
  gallery: {
    items: [
      { caption: "Brooklyn, NY", image: "" },
      { caption: "Lisbon, Portugal", image: "" },
      { caption: "Mexico City, MX", image: "" },
      { caption: "Tokyo, Japan", image: "" },
    ],
  },
  footer: {
    text: "© Your Name. Built with websitebuilder.",
  },
};
