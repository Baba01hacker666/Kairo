import { VideoTimeline } from '../../tools/src/index.js';
/** Optional video-editing facade with a lazy timeline and no renderer dependency. */
export declare class AppVideoSuite {
    private readonly app;
    private timeline?;
    constructor(app: unknown);
    get videoTimeline(): VideoTimeline;
    createVideoTimeline(durationSeconds?: number): VideoTimeline;
    addCameraShot(time: number, duration: number, shotType: 'orbit' | 'pan' | 'dolly' | 'crane', config: any): void;
    addVideoOverlay(time: number, duration: number, url: string, maskConfig?: any): void;
    addVideoText(time: number, duration: number, text: string): void;
    addVideoTransition(time: number, duration: number, transitionType: 'wipeLeft' | 'wipeRight' | 'fadeBlack' | 'circleWipe' | 'glitch'): void;
    addVideoColorGrading(time: number, duration: number, preset: 'cinematicWarm' | 'cyberpunkNeon' | 'noir' | 'sepia' | 'vintage' | 'none'): void;
    playVideo(): void;
    pauseVideo(): void;
    seekVideo(timeSeconds: number): void;
    exportVideo(filename?: string): Promise<void>;
}
