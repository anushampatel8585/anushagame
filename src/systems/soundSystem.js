import { Howl, Howler } from 'howler';

class SoundSystem {
  constructor() {
    this.sounds = {};
    this.initialized = false;
    this.muted = false;
  }

  init() {
    if (this.initialized) return;

    this.sounds = {
      ambience: new Howl({
        src: ['./sounds/cyberpunk_ambience.mp3'],
        loop: true,
        volume: 0.4,
        preload: true,
        onloaderror: (id, err) => console.warn('Sound load error:', err)
      }),
      engineIdle: new Howl({
        src: ['./sounds/engine_idle.mp3'],
        loop: true,
        volume: 0.3,
        preload: true,
        onloaderror: (id, err) => console.warn('Sound load error:', err)
      }),
      engineAccelerate: new Howl({
        src: ['./sounds/engine_accelerate.mp3'],
        loop: true,
        volume: 0,
        preload: true,
        onloaderror: (id, err) => console.warn('Sound load error:', err)
      }),
      nitro: new Howl({
        src: ['./sounds/nitro_boost.mp3'],
        loop: false,
        volume: 0.7,
        preload: true,
        onloaderror: (id, err) => console.warn('Sound load error:', err)
      }),
      crash: new Howl({
        src: ['./sounds/car_crash.mp3'],
        loop: false,
        volume: 0.8,
        preload: true,
        onloaderror: (id, err) => console.warn('Sound load error:', err)
      }),
      uiClick: new Howl({
        src: ['./sounds/ui_click.mp3'],
        loop: false,
        volume: 0.5,
        preload: true,
        onloaderror: (id, err) => console.warn('Sound load error:', err)
      }),
    };

    this.initialized = true;
  }

  play(name) {
    if (!this.initialized) return;
    const sound = this.sounds[name];
    if (sound && !this.muted) {
      sound.play();
    }
  }

  stop(name) {
    if (!this.initialized) return;
    const sound = this.sounds[name];
    if (sound) sound.stop();
  }

  stopAll() {
    if (!this.initialized) return;
    Object.values(this.sounds).forEach(s => s.stop());
  }

  setVolume(name, volume) {
    if (!this.initialized) return;
    const sound = this.sounds[name];
    if (sound) sound.volume(Math.max(0, Math.min(1, volume)));
  }

  fadeIn(name, duration = 1000, targetVolume = null) {
    if (!this.initialized) return;
    const sound = this.sounds[name];
    if (!sound || this.muted) return;
    const vol = targetVolume !== null ? targetVolume : sound.volume();
    sound.volume(0);
    if (!sound.playing()) sound.play();
    sound.fade(0, vol, duration);
  }

  fadeOut(name, duration = 1000) {
    if (!this.initialized) return;
    const sound = this.sounds[name];
    if (!sound) return;
    const currentVol = sound.volume();
    sound.fade(currentVol, 0, duration);
    setTimeout(() => sound.stop(), duration);
  }

  toggleMute() {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    return this.muted;
  }

  isPlaying(name) {
    if (!this.initialized) return false;
    const sound = this.sounds[name];
    return sound ? sound.playing() : false;
  }
}

export const soundSystem = new SoundSystem();
