// src/services/soundService.js
import Sound from 'react-native-sound';

// Enable playback in silence mode (iOS)
Sound.setCategory('Playback');

class SoundService {
  constructor() {
    this.sounds = {};
    this.soundEnabled = true;
    this.initialized = false;
    this.volume = 1.0; // Default volume (0.0 to 1.0)
  }

  initializeSounds() {
    if (this.initialized) {
      return;
    }

    try {
      // For Android: files should be in android/app/src/main/res/raw/
      // For iOS: files should be added to Xcode project
      // File names without extension, lowercase
      
      this.sounds.button = new Sound('button.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load button sound', error);
        } else {
          this.sounds.button.setVolume(this.volume);
        }
      });

      this.sounds.success = new Sound('success.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load success sound', error);
        } else {
          this.sounds.success.setVolume(this.volume);
        }
      });

      this.sounds.fail = new Sound('fail.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load fail sound', error);
        } else {
          this.sounds.fail.setVolume(this.volume);
        }
      });

      this.sounds.bubble = new Sound('bubble.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load bubble sound', error);
        } else {
          this.sounds.bubble.setVolume(this.volume);
        }
      });

      this.sounds.fishingStart = new Sound('fishingstart.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load fishingstart sound', error);
        } else {
          this.sounds.fishingStart.setVolume(this.volume);
        }
      });

      this.sounds.fishingRodRealEnd = new Sound('fishingrodrealend.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load fishingrodrealend sound', error);
        } else {
          this.sounds.fishingRodRealEnd.setVolume(this.volume);
        }
      });

      this.initialized = true;
    } catch (error) {
      console.error('Error initializing sounds:', error);
    }
  }

  playSound(soundName) {
    if (!this.soundEnabled || !this.sounds[soundName]) {
      return;
    }

    this.sounds[soundName].play((success) => {
      if (!success) {
        this.sounds[soundName].reset();
      }
    });
  }

  playButton() {
    this.playSound('button');
  }

  playSuccess() {
    this.playSound('success');
  }

  playFail() {
    this.playSound('fail');
  }

  playBubble() {
    this.playSound('bubble');
  }

  playFishingStart() {
    this.playSound('fishingStart');
  }

  playFishingRodRealEnd() {
    this.playSound('fishingRodRealEnd');
  }

  // Set volume for all sounds (0.0 to 1.0)
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume)); // Clamp between 0 and 1
    
    // Update volume for all loaded sounds
    Object.values(this.sounds).forEach(sound => {
      if (sound) {
        sound.setVolume(this.volume);
      }
    });
  }

  // Get current volume
  getVolume() {
    return this.volume;
  }

  updateSoundEnabled(enabled) {
    this.soundEnabled = enabled;
  }

  release() {
    Object.values(this.sounds).forEach(sound => {
      if (sound) {
        sound.release();
      }
    });
    this.sounds = {};
    this.initialized = false;
  }

  // Reload sounds - releases old sounds and reinitializes fresh ones
  reloadSounds() {
    console.log('Reloading sounds...');
    this.release();
    this.initializeSounds();
  }
}

export default new SoundService();