// DEMO CATALOG — sample metadata for UI development only.
// Scores, schedules and counts are illustrative, not sourced from a provider.
export type Kind = "anime" | "manga";
export type ReleaseStatus = "Airing" | "Finished" | "Publishing" | "Upcoming" | "Hiatus";
export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface Title {
  id: string;
  kind: Kind;
  title: string;
  native?: string;
  year: number;
  status: ReleaseStatus;
  format: string; // TV, Movie, Manga, Manhwa...
  genres: string[];
  units: number | null; // episodes or chapters; null = ongoing/unknown
  demoScore: number; // 0-10 SAMPLE score
  synopsis: string;
  studio?: string;
  author?: string;
  hue: [number, number]; // poster gradient hues
  trending?: boolean;
  updatedDaysAgo?: number;
  airsOn?: Weekday;
}

export const GENRES = [
  "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mystery",
  "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller",
] as const;

export const CATALOG: Title[] = [
  { id: "frieren", kind: "anime", title: "Frieren: Beyond Journey's End", native: "葬送のフリーレン", year: 2023, status: "Airing", format: "TV", genres: ["Adventure", "Drama", "Fantasy"], units: 28, demoScore: 9.1, studio: "Madhouse", synopsis: "After the hero's party defeats the Demon King, the long-lived elf mage Frieren sets out on a new journey to understand the humans she outlived.", hue: [160, 200], trending: true, updatedDaysAgo: 1, airsOn: "Fri" },
  { id: "jjk", kind: "anime", title: "Jujutsu Kaisen", native: "呪術廻戦", year: 2020, status: "Airing", format: "TV", genres: ["Action", "Supernatural"], units: 47, demoScore: 8.6, studio: "MAPPA", synopsis: "A high-schooler swallows a cursed relic and joins a secret school of sorcerers fighting malevolent curses.", hue: [270, 330], trending: true, updatedDaysAgo: 2, airsOn: "Thu" },
  { id: "spyfamily", kind: "anime", title: "Spy x Family", native: "スパイファミリー", year: 2022, status: "Airing", format: "TV", genres: ["Action", "Comedy", "Slice of Life"], units: 37, demoScore: 8.4, studio: "Wit / CloverWorks", synopsis: "A spy, an assassin and a telepath form a fake family — each keeping their secret from the others.", hue: [340, 20], trending: true, updatedDaysAgo: 3, airsOn: "Sat" },
  { id: "aot", kind: "anime", title: "Attack on Titan", native: "進撃の巨人", year: 2013, status: "Finished", format: "TV", genres: ["Action", "Drama", "Mystery"], units: 89, demoScore: 9.0, studio: "WIT / MAPPA", synopsis: "Humanity lives behind enormous walls to survive giant man-eating Titans — until the walls fall.", hue: [20, 50] },
  { id: "dandadan", kind: "anime", title: "Dandadan", native: "ダンダダン", year: 2024, status: "Airing", format: "TV", genres: ["Action", "Comedy", "Supernatural", "Sci-Fi"], units: 24, demoScore: 8.7, studio: "Science SARU", synopsis: "A believer in ghosts and a believer in aliens dare each other into the unknown and find both.", hue: [300, 190], trending: true, updatedDaysAgo: 0, airsOn: "Thu" },
  { id: "solo", kind: "anime", title: "Solo Leveling", native: "俺だけレベルアップな件", year: 2024, status: "Airing", format: "TV", genres: ["Action", "Fantasy"], units: 25, demoScore: 8.3, studio: "A-1 Pictures", synopsis: "The weakest hunter gains a mysterious system that lets him level up without limit.", hue: [230, 260], trending: true, updatedDaysAgo: 4, airsOn: "Sun" },
  { id: "kimi-no-na-wa", kind: "anime", title: "Your Name.", native: "君の名は。", year: 2016, status: "Finished", format: "Movie", genres: ["Romance", "Drama", "Supernatural"], units: 1, demoScore: 8.8, studio: "CoMix Wave", synopsis: "Two strangers find themselves swapping bodies across distance — and time.", hue: [200, 30] },
  { id: "bocchi", kind: "anime", title: "Bocchi the Rock!", native: "ぼっち・ざ・ろっく！", year: 2022, status: "Finished", format: "TV", genres: ["Comedy", "Slice of Life"], units: 12, demoScore: 8.8, studio: "CloverWorks", synopsis: "A painfully shy guitarist joins a band and slowly finds her voice on stage.", hue: [330, 50] },
  { id: "kaiju8", kind: "anime", title: "Kaiju No. 8", native: "怪獣8号", year: 2024, status: "Upcoming", format: "TV", genres: ["Action", "Sci-Fi"], units: null, demoScore: 7.9, studio: "Production I.G", synopsis: "A cleanup worker who dreamed of joining the Defense Force gains the power to become a kaiju.", hue: [120, 180], airsOn: "Sat" },
  { id: "onepiece-m", kind: "manga", title: "One Piece", native: "ワンピース", year: 1997, status: "Publishing", format: "Manga", genres: ["Action", "Adventure", "Comedy"], units: null, demoScore: 9.2, author: "Eiichiro Oda", synopsis: "Monkey D. Luffy and his crew sail the Grand Line in search of the legendary treasure.", hue: [10, 45], trending: true, updatedDaysAgo: 1, airsOn: "Mon" },
  { id: "chainsaw-m", kind: "manga", title: "Chainsaw Man", native: "チェンソーマン", year: 2018, status: "Publishing", format: "Manga", genres: ["Action", "Horror", "Supernatural"], units: null, demoScore: 8.7, author: "Tatsuki Fujimoto", synopsis: "A broke devil hunter merges with his chainsaw devil pet and gets swept into a world of public safety hunters.", hue: [0, 30], trending: true, updatedDaysAgo: 2, airsOn: "Tue" },
  { id: "berserk-m", kind: "manga", title: "Berserk", native: "ベルセルク", year: 1989, status: "Publishing", format: "Manga", genres: ["Action", "Drama", "Fantasy", "Horror"], units: null, demoScore: 9.4, author: "Kentaro Miura", synopsis: "The lone mercenary Guts wages an endless war against demons and fate itself.", hue: [350, 260] },
  { id: "vagabond-m", kind: "manga", title: "Vagabond", native: "バガボンド", year: 1998, status: "Hiatus", format: "Manga", genres: ["Action", "Drama"], units: 327, demoScore: 9.1, author: "Takehiko Inoue", synopsis: "A fictional retelling of swordsman Miyamoto Musashi's path toward enlightenment.", hue: [40, 90] },
  { id: "sololeveling-m", kind: "manga", title: "Solo Leveling", native: "나 혼자만 레벨업", year: 2018, status: "Finished", format: "Manhwa", genres: ["Action", "Fantasy"], units: 200, demoScore: 8.6, author: "Chugong / DUBU", synopsis: "The webtoon that started it all — a weak hunter becomes the only one who can level up.", hue: [220, 280], trending: true, updatedDaysAgo: 6 },
  { id: "frieren-m", kind: "manga", title: "Frieren", native: "葬送のフリーレン", year: 2020, status: "Publishing", format: "Manga", genres: ["Adventure", "Fantasy", "Drama"], units: null, demoScore: 9.0, author: "Kanehito Yamada / Tsukasa Abe", synopsis: "The source manga of the elf mage's reflective journey.", hue: [150, 210], updatedDaysAgo: 5, airsOn: "Wed" },
  { id: "kagurabachi-m", kind: "manga", title: "Kagurabachi", native: "カグラバチ", year: 2023, status: "Publishing", format: "Manga", genres: ["Action", "Supernatural", "Thriller"], units: null, demoScore: 8.2, author: "Takeru Hokazono", synopsis: "A swordsmith's son hunts the sorcerers who stole his father's enchanted blades.", hue: [190, 330], trending: true, updatedDaysAgo: 1, airsOn: "Mon" },
  { id: "blue-period-m", kind: "manga", title: "Blue Period", native: "ブルーピリオド", year: 2017, status: "Publishing", format: "Manga", genres: ["Drama", "Slice of Life"], units: null, demoScore: 8.4, author: "Tsubasa Yamaguchi", synopsis: "A bored delinquent discovers painting and throws himself at Japan's toughest art school.", hue: [210, 240], updatedDaysAgo: 8 },
];

export const OPEN_ENDED_DEFAULT = 999;
export const maxUnits = (t: Title) => t.units ?? OPEN_ENDED_DEFAULT;
export const unitLabel = (k: Kind) => (k === "anime" ? "Episode" : "Chapter");
