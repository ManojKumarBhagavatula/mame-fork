import { CATALOG, type Kind, type Title } from "@/lib/catalog";

/**
 * Metadata provider abstraction. Swap DemoProvider for a licensed provider
 * (AniList, Kitsu, MAL API, or a commercial feed) by implementing this interface.
 */
export interface SearchQuery {
  q?: string | undefined;
  kind?: Kind | undefined;
  genre?: string | undefined;
  status?: string | undefined;
  format?: string | undefined;
}

export interface MetadataProvider {
  readonly name: string;
  readonly isDemo: boolean;
  list(): Promise<Title[]>;
  get(id: string): Promise<Title | null>;
  search(query: SearchQuery): Promise<Title[]>;
}

/** Media source abstraction — no sources are configured in this build. */
export interface MediaSource {
  name: string;
  url: string;
  licensed: true;
}
export interface MediaProvider {
  sourcesFor(titleId: string): Promise<MediaSource[]>;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const demoProvider: MetadataProvider = {
  name: "NEONVERSE demo catalog",
  isDemo: true,
  async list() {
    return CATALOG;
  },
  async get(id) {
    return CATALOG.find((t) => t.id === id) ?? null;
  },
  async search({ q, kind, genre, status, format }) {
    await delay(250);
    const needle = q?.trim().toLowerCase();
    return CATALOG.filter(
      (t) =>
        (!kind || t.kind === kind) &&
        (!genre || t.genres.includes(genre)) &&
        (!status || t.status === status) &&
        (!format || t.format === format) &&
        (!needle ||
          t.title.toLowerCase().includes(needle) ||
          t.native?.includes(needle) ||
          t.genres.some((g) => g.toLowerCase().includes(needle))),
    );
  },
};

export const noMediaProvider: MediaProvider = {
  async sourcesFor() {
    return [];
  },
};

export const metadata: MetadataProvider = demoProvider;
export const media: MediaProvider = noMediaProvider;

export function searchFilter(list: Title[], q: SearchQuery) {
  // sync helper used by tests
  const needle = q.q?.trim().toLowerCase();
  return list.filter(
    (t) =>
      (!q.kind || t.kind === q.kind) &&
      (!q.genre || t.genres.includes(q.genre)) &&
      (!needle || t.title.toLowerCase().includes(needle)),
  );
}
