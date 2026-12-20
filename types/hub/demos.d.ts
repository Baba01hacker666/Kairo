export type DemoCategory = 'studio' | 'wasm' | '3d' | 'physics' | 'ai';
export type DemoFilter = 'all' | DemoCategory;
export type ArtworkKind = 'forest' | 'studio' | 'crystal' | 'neon' | 'track' | 'blocks' | 'dungeon' | 'wasm' | 'physics' | 'ai' | 'space' | 'cinematic' | 'nature' | 'geometry' | 'chart';
export interface Demo {
    title: string;
    description: string;
    href: string;
    categories: readonly DemoCategory[];
    tags: readonly string[];
    label: string;
    art: ArtworkKind;
    accent: string;
    image?: string;
    featured?: boolean;
}
export declare const demos: readonly Demo[];
/** Filter by category and by all whitespace-separated search terms. */
export declare function filterDemos(query: string, category: DemoFilter): Demo[];
