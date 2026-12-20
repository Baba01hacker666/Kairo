import { VideoTimeline } from '@kairo/tools';

/** Optional video-editing facade with a lazy timeline and no renderer dependency. */
export class AppVideoSuite {
  private timeline?: VideoTimeline;

  constructor(private readonly app: unknown) {}

  public get videoTimeline(): VideoTimeline {
    return this.timeline ??= new VideoTimeline(this.app);
  }

  public createVideoTimeline(durationSeconds: number = 10.0): VideoTimeline {
    this.timeline = new VideoTimeline(this.app, durationSeconds);
    return this.timeline;
  }

  public addCameraShot(time: number, duration: number, shotType: 'orbit' | 'pan' | 'dolly' | 'crane', config: any): void {
    const track = this.videoTimeline.tracks.find(t => t.type === 'camera');
    if (track) {
      this.videoTimeline.addClip(track.id, {
        name: `Camera ${shotType}`,
        type: 'camera',
        startTime: time,
        duration,
        props: { shotType, ...config }
      });
    }
  }

  public addVideoOverlay(time: number, duration: number, url: string, maskConfig?: any): void {
    const track = this.videoTimeline.tracks.find(t => t.type === 'overlay');
    if (track) {
      this.videoTimeline.addClip(track.id, {
        name: 'Image Overlay',
        type: 'overlay',
        startTime: time,
        duration,
        props: { url, ...maskConfig }
      });
    }
  }

  public addVideoText(time: number, duration: number, text: string): void {
    const track = this.videoTimeline.tracks.find(t => t.type === 'text');
    if (track) {
      this.videoTimeline.addClip(track.id, {
        name: 'Title Card',
        type: 'text',
        startTime: time,
        duration,
        props: { text }
      });
    }
  }

  public addVideoTransition(time: number, duration: number, transitionType: 'wipeLeft' | 'wipeRight' | 'fadeBlack' | 'circleWipe' | 'glitch'): void {
    const track = this.videoTimeline.tracks.find(t => t.type === 'transition');
    if (track) {
      this.videoTimeline.addClip(track.id, {
        name: `Transition ${transitionType}`,
        type: 'transition',
        startTime: time,
        duration,
        props: { transitionType }
      });
    }
  }

  public addVideoColorGrading(time: number, duration: number, preset: 'cinematicWarm' | 'cyberpunkNeon' | 'noir' | 'sepia' | 'vintage' | 'none'): void {
    const track = this.videoTimeline.tracks.find(t => t.type === 'colorGrade');
    if (track) {
      this.videoTimeline.addClip(track.id, {
        name: `Color Grade ${preset}`,
        type: 'colorGrade',
        startTime: time,
        duration,
        props: { preset }
      });
    }
  }

  public playVideo(): void {
    this.videoTimeline.play();
  }

  public pauseVideo(): void {
    this.videoTimeline.pause();
  }

  public seekVideo(timeSeconds: number): void {
    this.videoTimeline.seek(timeSeconds);
  }

  public exportVideo(filename: string = 'kairo-video-edit.webm'): Promise<void> {
    return this.videoTimeline.exportVideo(filename);
  }
}
