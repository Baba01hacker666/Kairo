export interface StoryLine {
    speaker: string;
    avatar: string;
    text: string;
}
/** Authored story beats live apart from runtime progression and rendering. */
export declare const STORY_SCRIPTS: Record<string, StoryLine[]>;
