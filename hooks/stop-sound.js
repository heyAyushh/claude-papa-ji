#!/usr/bin/env node

const path = require('path');
const fs = require('fs');

// Load configuration for debug mode
const configPath = path.join(__dirname, '..', '.claude-plugin', 'plugin.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const settings = config.settings || {};

const pidFile = path.join(__dirname, '..', '.music-player.pid');

try {
  if (fs.existsSync(pidFile)) {
    const pid = parseInt(fs.readFileSync(pidFile, 'utf8').trim());

    if (settings.debug) {
      console.error(`[prompt-audio-notifier] Stopping music player (PID: ${pid})`);
    }

    // Kill the process tree (parent and all children like afplay)
    try {
      // Kill the entire process group
      process.kill(-pid, 'SIGTERM');
      if (settings.debug) {
        console.error('[prompt-audio-notifier] Music stopped');
      }
    } catch (error) {
      // If that fails, try killing just the process
      try {
        process.kill(pid, 'SIGKILL');
        // Also kill any afplay processes
        require('child_process').exec('killall afplay 2>/dev/null');
      } catch (err) {
        // Process might already be dead
        if (settings.debug && err.code !== 'ESRCH') {
          console.error(`[prompt-audio-notifier] Error stopping music: ${err.message}`);
        }
      }
    }

    // Remove PID file
    fs.unlinkSync(pidFile);
  }
} catch (error) {
  if (settings.debug) {
    console.error(`[prompt-audio-notifier] Error in stop script: ${error.message}`);
  }
}

process.exit(0);
