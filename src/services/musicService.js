// src/services/musicService.js
import Sound from 'react-native-sound';
import AsyncStorage from '@react-native-async-storage/async-storage';

Sound.setCategory('Playback');

class MusicService {
  constructor() {
    this.tracks = {};
    this.currentTrack = null;
    this.currentAreaName = null;
    this.musicEnabled = true;
    this.isInitialized = false;
    this.volume = 0.3;
  }

  async initializeMusicService() {
    if (this.isInitialized) {
      console.log('✓ Music already initialized');
      return;
    }

    console.log('Initializing music service...');

    try {
      const setting = await AsyncStorage.getItem('backgroundMusicEnabled');
      if (setting !== null) {
        this.musicEnabled = JSON.parse(setting);
        console.log('Music enabled:', this.musicEnabled);
      }

      await this.loadTrack('whisperinggrove', 'Whisperwind Grove');
      await this.loadTrack('sunkengrotto', 'Sunken Grotto');
      await this.loadTrack('dragonstoothshoals', "Dragon's Tooth Shoals");
      await this.loadTrack('celestialabyss', 'Celestial Abyss');

      this.isInitialized = true;
      console.log('✓ Music service initialized successfully');
      console.log('Available tracks:', Object.keys(this.tracks));
    } catch (error) {
      console.error('Failed to initialize music:', error);
    }
  }

  loadTrack(fileName, areaName) {
    return new Promise((resolve) => {
      console.log(`Loading: ${fileName} for ${areaName}`);

      const sound = new Sound(fileName, Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.error(`✗ Failed to load ${fileName}:`, error);
          resolve();
          return;
        }

        console.log(`✓ Loaded: ${fileName}`);
        sound.setVolume(this.volume);
        sound.setNumberOfLoops(-1);
        this.tracks[areaName] = sound;
        resolve();
      });
    });
  }

  playMusicForArea(areaName) {
    console.log('=== PLAY MUSIC ===');
    console.log('Area:', areaName);
    console.log('Enabled:', this.musicEnabled);
    console.log('Initialized:', this.isInitialized);

    if (!this.musicEnabled) {
      console.log('Music is disabled');
      return;
    }

    if (!this.isInitialized) {
      console.log('Music not initialized yet');
      return;
    }

    const track = this.tracks[areaName];

    if (!track) {
      console.error('Track not found for area:', areaName);
      console.log('Available:', Object.keys(this.tracks));
      return;
    }

    if (this.currentAreaName === areaName && this.currentTrack?.isPlaying()) {
      console.log('Already playing this track');
      return;
    }

    this.stopMusic();

    this.currentTrack = track;
    this.currentAreaName = areaName;

    console.log('🎵 Playing:', areaName);
    this.currentTrack.play((success) => {
      if (success) {
        console.log('✓ Playback started successfully');
      } else {
        console.error('✗ Playback failed');
        this.currentTrack = null;
        this.currentAreaName = null;
      }
    });
  }

  stopMusic() {
    if (this.currentTrack) {
      console.log('Stopping music');
      this.currentTrack.stop(() => {
        if (this.currentTrack) {
          this.currentTrack.setCurrentTime(0);
        }
      });
      this.currentTrack = null;
      this.currentAreaName = null;
    }
  }

  pauseMusic() {
    if (this.currentTrack?.isPlaying()) {
      console.log('Pausing music');
      this.currentTrack.pause();
    }
  }

  resumeMusic() {
    if (this.currentTrack && this.musicEnabled && !this.currentTrack.isPlaying()) {
      console.log('Resuming music');
      this.currentTrack.play();
    }
  }

  async updateMusicEnabled(enabled) {
    console.log('Setting music enabled:', enabled);
    this.musicEnabled = enabled;
    await AsyncStorage.setItem('backgroundMusicEnabled', JSON.stringify(enabled));

    if (!enabled) {
      this.stopMusic();
    } else if (this.currentAreaName) {
      this.playMusicForArea(this.currentAreaName);
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    Object.values(this.tracks).forEach(track => {
      if (track) track.setVolume(this.volume);
    });
  }

  getVolume() {
    return this.volume;
  }

  getMusicEnabled() {
    return this.musicEnabled;
  }

  release() {
    console.log('Releasing music service');
    this.stopMusic();
    Object.values(this.tracks).forEach(track => {
      if (track) track.release();
    });
    this.tracks = {};
    this.isInitialized = false;
  }
}

export default new MusicService();