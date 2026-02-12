/**
 * Singleton AudioContext manager with lazy initialization.
 * AudioContext requires a user gesture to start on most browsers.
 */
export class AudioContextManager {
  private static instance: AudioContext | null = null;

  static get(): AudioContext {
    if (!this.instance) {
      this.instance = new AudioContext();
    }
    return this.instance;
  }

  static async resume(): Promise<void> {
    const ctx = this.get();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
  }

  static isInitialized(): boolean {
    return this.instance !== null;
  }

  static async close(): Promise<void> {
    if (this.instance) {
      await this.instance.close();
      this.instance = null;
    }
  }
}
