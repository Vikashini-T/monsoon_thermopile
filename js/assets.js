export const ASSET_MANIFEST = {
  images: {
    // Future sprite sheets and backgrounds
  },
  audio: {
    // Future sound effects and ambient monsoon audio
  },
};

export class AssetManager {
  constructor() {
    this.images = new Map();
    this.audio = new Map();
    this.loaded = false;
  }

  async loadAll(manifest = ASSET_MANIFEST) {
    const imageEntries = Object.entries(manifest.images);
    const audioEntries = Object.entries(manifest.audio);

    const imagePromises = imageEntries.map(([key, src]) => this.loadImage(key, src));
    const audioPromises = audioEntries.map(([key, src]) => this.loadAudio(key, src));

    await Promise.all([...imagePromises, ...audioPromises]);
    this.loaded = true;
  }

  loadImage(key, src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  }

  loadAudio(key, src) {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.oncanplaythrough = () => {
        this.audio.set(key, audio);
        resolve(audio);
      };
      audio.onerror = () => resolve(null);
      audio.src = src;
    });
  }
}
