# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Claude Code plugin that plays audio files in a continuous loop when users submit prompts. It provides instant audio feedback for workflow and can play custom playlists during coding sessions.

## Architecture

### Hook System

The plugin uses Claude Code's hook system with two key hooks:

1. **UserPromptSubmit Hook** - Triggered when user submits a prompt
   - Defined in `hooks/hooks.json`
   - Executes `start-music.sh` which manages the background music player
   - Uses `${CLAUDE_PLUGIN_ROOT}` environment variable for plugin path resolution

2. **Stop Hook** - Triggered when Claude Code exits (configured in project settings)
   - Executes `stop-sound.js` to clean up background processes
   - Must be manually added to `.claude/settings.local.json` (NOT part of plugin manifest)

### Background Process Management

The plugin uses a sophisticated process management system to ensure clean starts and stops:

1. **start-music.sh** (entry point):
   - Calls `stop-sound.js` to kill any existing player
   - Launches `play-sound-background.js` detached via `nohup`
   - Waits 0.5s for PID file creation
   - Exits immediately (music continues in background)

2. **play-sound-background.js** (background player):
   - Writes PID to `.music-player.pid` for tracking
   - Scans `sounds/` directory for supported audio files (.wav, .mp3, .ogg, .flac, .m4a, .aac)
   - Shuffles playlist using Fisher-Yates algorithm (if shuffle enabled)
   - Plays tracks sequentially in infinite loop
   - Re-shuffles on each complete loop

3. **stop-sound.js** (cleanup):
   - Reads PID from `.music-player.pid`
   - Kills process tree including child processes (afplay/mpg123)
   - Removes PID file
   - Handles missing/dead processes gracefully

### Configuration System

Settings are stored in `.claude-plugin/plugin.json`:

- `enabled` (boolean, default: true) - Master on/off switch
- `volume` (number, 0-1, default: 0.5) - Playback volume
- `shuffle` (boolean, default: true) - Randomize playlist order
- `delayBetweenTracks` (number, default: 0) - Milliseconds between tracks
- `debug` (boolean, default: false) - Enable debug logging to stderr

All scripts read this configuration at runtime using relative paths from `__dirname`.

## Development Commands

### Testing

```bash
# Test manual playback (plays all sounds in loop, Ctrl+C to stop)
npm test
# or
node hooks/play-sound.js

# Test background player
node hooks/play-sound-background.js

# Test stop functionality
node hooks/stop-sound.js
```

### Process Management

```bash
# Find running background player
ps aux | grep play-sound

# Manually kill all audio processes
killall -9 node afplay

# Clean up PID file
rm -f .music-player.pid
```

### Installation Testing

```bash
# Create global symlink
ln -s $(pwd) ~/.claude/plugins/prompt-audio-notifier

# Verify symlink
ls -la ~/.claude/plugins/prompt-audio-notifier

# Check plugin loads (after restart)
ls ~/.claude/plugins/
```

## Important Implementation Details

### Why Two Play Scripts?

- **play-sound.js**: Simple single-play script (legacy, referenced in hooks.json but replaced by start-music.sh)
- **play-sound-background.js**: Continuous looping player with PID tracking for process management

The current implementation uses `start-music.sh` as the entry point to properly manage the background process lifecycle.

### PID File Management

The `.music-player.pid` file is critical for clean process management:
- Written by `play-sound-background.js` immediately on startup
- Read by `stop-sound.js` to kill the correct process
- Removed after successful cleanup
- Should NOT be committed to git (.gitignore entry exists)

### Hook Configuration Location

**Critical**: Hooks must be configured in TWO places:

1. **Plugin manifest** (`.claude-plugin/plugin.json`):
   ```json
   "hooks": "hooks/hooks.json"
   ```

2. **Project settings** (`.claude/settings.local.json`):
   - Stop hook must be manually added here
   - Separate `.claude/hooks.json` files are NOT read by Claude Code
   - Bash permissions must include node commands and script paths

### Cross-Platform Audio

Uses `sound-play` npm library which wraps platform-specific players:
- macOS: `afplay`
- Linux: `mpg123`, `aplay`, etc.
- Windows: PowerShell audio APIs

The stop script specifically kills `afplay` on macOS; adapt for other platforms.

### Error Handling Philosophy

All scripts fail gracefully:
- Missing audio files → silent exit
- Configuration errors → use defaults
- Process already dead → continue cleanup
- Debug mode OFF by default → no noise in normal operation

## Adding Features

### Supporting New Audio Formats

Add extension to `supportedExtensions` array in both play scripts:
```javascript
const supportedExtensions = ['.wav', '.mp3', '.ogg', '.flac', '.m4a', '.aac', '.new'];
```

### Adding New Settings

1. Add to `.claude-plugin/plugin.json` settings object
2. Read in scripts: `settings.yourNewSetting`
3. Provide sensible default: `settings.yourNewSetting || defaultValue`
4. Document in README.md

### Modifying Playlist Behavior

Edit `play-sound-background.js`:
- Line 46-50: Fisher-Yates shuffle implementation
- Line 84-95: Loop and reshuffle logic
- Line 97-98: Delay between tracks (use `settings.delayBetweenTracks`)

## Files You Should Not Modify

- `node_modules/` - Dependencies
- `.music-player.pid` - Runtime process tracking (auto-generated)
- `package-lock.json` - Lock file (regenerate via `npm install`)
- `sounds/.gitkeep` - Ensures sounds directory exists in git

## Common Development Pitfalls

1. **Multiple music instances playing**: Forgot to call `stop-sound.js` before starting new player
2. **Hooks not triggering**: Hooks must be in `.claude/settings.local.json`, not separate hooks.json
3. **Permission denied**: Shell scripts need execute permissions (`chmod +x hooks/*.sh`)
4. **Process won't die**: PID file may be stale, manually `killall node afplay`
5. **Paths breaking**: Always use `path.join(__dirname, ..)` for relative paths, never hardcode
