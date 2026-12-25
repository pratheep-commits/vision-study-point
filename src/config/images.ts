/**
 * Dedicated Image Configuration for Vision Study Point
 *
 * IMPORTANT:
 * Actual tuition-centre building and classroom photographs will be supplied later.
 * Replace the `url` fields below with local assets (e.g. `/images/campus.jpg`) or
 * hosted URLs once real photography is ready.
 * Temporary educational stock photography is used strictly as visual placeholders.
 */

export interface ImageConfigItem {
  url: string;
  alt: string;
  isPlaceholder: boolean;
  replaceNote: string;
}

export const SITE_IMAGES = {
  heroCampus: {
    url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
    alt: "Students walking together on an educational campus",
    isPlaceholder: true,
    replaceNote: "Replace with actual Vision Study Point building exterior & students photo.",
  },
  aboutClassroom: {
    url: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80",
    alt: "Interactive classroom lecture and mentoring session",
    isPlaceholder: true,
    replaceNote: "Replace with real Vision Study Point classroom teaching photograph.",
  },
  loginCampusBg: {
    url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1000&q=80",
    alt: "Educational institution campus backdrop",
    isPlaceholder: true,
    replaceNote: "Replace with real Vision Study Point building facade.",
  },
  faculty: {
    raghav: {
      url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80",
      alt: "Dr. Raghavendra Rao - Physics & Academic Director",
      isPlaceholder: true,
      replaceNote: "Replace with actual faculty portrait.",
    },
    arjun: {
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
      alt: "Prof. Arjun Mehta - Mathematics Lead",
      isPlaceholder: true,
      replaceNote: "Replace with actual faculty portrait.",
    },
    priya: {
      url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
      alt: "Dr. Priya Nair - Chemistry & NEET Mentor",
      isPlaceholder: true,
      replaceNote: "Replace with actual faculty portrait.",
    },
    ananya: {
      url: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=600&q=80",
      alt: "Ms. Ananya Sharma - Biology & Foundation Head",
      isPlaceholder: true,
      replaceNote: "Replace with actual faculty portrait.",
    },
  },
} satisfies Record<string, ImageConfigItem | Record<string, ImageConfigItem>>;
