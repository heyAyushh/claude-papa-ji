#!/usr/bin/env node

const sound = require('sound-play');
const path = require('path');
const fs = require('fs');

// Load configuration
const configPath = path.join(__dirname, '..', '.claude-plugin', 'plugin.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const settings = config.settings || {};

// Check if enabled (default: true)
if (settings.enabled === false) {
  process.exit(0);
}

// Get volume (default: 0.5, range: 0-1)
const volume = Math.max(0, Math.min(1, settings.volume || 0.5));

// Get sounds directory path
const soundsDir = path.join(__dirname, '..', 'sounds');

// Get all audio files from sounds directory
const supportedExtensions = ['.wav', '.mp3', '.ogg', '.flac', '.m4a', '.aac'];
let soundFiles = [];

try {
  const files = fs.readdirSync(soundsDir);
  soundFiles = files
    .filter(file => {
      const ext = path.extname(file).toLowerCase();
      return supportedExtensions.includes(ext);
    })
    .map(file => path.join(soundsDir, file))
    .sort(); // Sort alphabetically for consistent order

  if (soundFiles.length === 0) {
    if (settings.debug) {
      console.error('[prompt-audio-notifier] No audio files found in sounds directory');
    }
    process.exit(0);
  }

  // Shuffle if enabled (default: true)
  if (settings.shuffle !== false) {
    // Fisher-Yates shuffle algorithm
    for (let i = soundFiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [soundFiles[i], soundFiles[j]] = [soundFiles[j], soundFiles[i]];
    }
    if (settings.debug) {
      console.error('[prompt-audio-notifier] Playlist shuffled');
    }
  }

  if (settings.debug) {
    console.error(`[prompt-audio-notifier] Found ${soundFiles.length} audio files`);
  }
} catch (error) {
  if (settings.debug) {
    console.error(`[prompt-audio-notifier] Error reading sounds directory: ${error.message}`);
  }
  process.exit(0);
}

// Pick a random sound
const randomIndex = Math.floor(Math.random() * soundFiles.length);
const soundPath = soundFiles[randomIndex];

if (settings.debug) {
  console.error(`[prompt-audio-notifier] Playing: ${path.basename(soundPath)}`);
}

// Play the sound and wait for it to finish
(async () => {
  try {
    await sound.play(soundPath, volume);
    process.exit(0);
  } catch (error) {
    if (settings.debug) {
      console.error(`[prompt-audio-notifier] Error playing sound: ${error.message}`);
    }
    process.exit(1);
  }
})();
