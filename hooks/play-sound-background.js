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

// Save PID so it can be killed later
const pidFile = path.join(__dirname, '..', '.music-player.pid');
fs.writeFileSync(pidFile, String(process.pid));

// Play sounds in a loop
let currentIndex = 0;

async function playNextSound() {
  const soundPath = soundFiles[currentIndex];

  try {
    if (settings.debug) {
      console.error(`[prompt-audio-notifier] Playing [${currentIndex + 1}/${soundFiles.length}]: ${path.basename(soundPath)}`);
    }

    await sound.play(soundPath, volume);

    // Move to next sound
    currentIndex = (currentIndex + 1) % soundFiles.length;

    // Re-shuffle when we loop back to the beginning
    if (currentIndex === 0 && settings.shuffle !== false) {
      for (let i = soundFiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [soundFiles[i], soundFiles[j]] = [soundFiles[j], soundFiles[i]];
      }
      if (settings.debug) {
        console.error('[prompt-audio-notifier] Playlist reshuffled for next loop');
      }
    }

    // Play next sound
    playNextSound();
  } catch (error) {
    if (settings.debug) {
      console.error(`[prompt-audio-notifier] Error playing ${path.basename(soundPath)}: ${error.message}`);
    }
    // Continue to next track even if one fails
    currentIndex = (currentIndex + 1) % soundFiles.length;
    playNextSound();
  }
}

// Start playing
playNextSound();
