# Prompt Audio Notifier

A Claude Code plugin that plays all audio files from the `sounds/` directory in a continuous loop when AI prompts start processing, providing instant audio feedback for your workflow.

## Features

- Plays ALL audio files in the `sounds/` directory when you submit a prompt to Claude Code
- Shuffle mode: randomizes playback order (enabled by default)
- Continuous looping: cycles through all sounds indefinitely with re-shuffle on each loop
- Auto-stop: automatically stops previous music when you submit a new prompt
- Runs in background: doesn't interfere with Claude's response generation
- Supports multiple formats: WAV, MP3, OGG, FLAC, M4A, AAC
- Customizable: adjust volume, shuffle, delay between tracks, enable/disable easily
- Cross-platform: works on macOS, Windows, and Linux

## Quick Start

```bash
# Clone or download the plugin
cd ~/your-plugins-directory
git clone <repository-url> prompt-audio-notifier

# Install dependencies
cd prompt-audio-notifier
npm install

# Add your audio files
cp /path/to/your/music.mp3 sounds/

# Create symlink for global use
ln -s $(pwd) ~/.claude/plugins/prompt-audio-notifier

# Restart Claude Code
```

## Installation

### Method 1: Global Plugin (Recommended)

**Step 1: Install dependencies**

```bash
cd prompt-audio-notifier
npm install
```

**Step 2: Add audio files**

Place one or more audio files in the `sounds/` directory:

```bash
# Add your audio files
cp ~/Music/lofi-beats.mp3 sounds/
cp ~/Music/ambient.wav sounds/
```

**Supported formats:** WAV, MP3, OGG, FLAC, M4A, AAC

**Step 3: Create global symlink**

```bash
ln -s /absolute/path/to/prompt-audio-notifier ~/.claude/plugins/prompt-audio-notifier
```

**Step 4: Update plugin manifest** (if not already done)

Ensure `.claude-plugin/plugin.json` contains:

```json
{
  "name": "prompt-audio-notifier",
  "version": "1.0.0",
  "description": "Plays an audio notification when AI prompts start processing",
  "hooks": "hooks/hooks.json",
  "settings": {
    "enabled": true,
    "volume": 0.5,
    "shuffle": true,
    "delayBetweenTracks": 0,
    "debug": false
  }
}
```

**Step 5: Restart Claude Code**

Exit and restart Claude Code to load the plugin.

### Method 2: Project-Level Hooks

**Step 1: Install dependencies**

```bash
cd prompt-audio-notifier
npm install
```

**Step 2: Add audio files**

```bash
cp ~/Music/notification.mp3 sounds/
```

**Step 3: Configure project settings**

Add hooks to your project's `.claude/settings.local.json`:

```json
{
  "permissions": {
    "allow": [
      "Bash(node:*)",
      "Bash(killall:*)",
      "Bash(/absolute/path/to/prompt-audio-notifier/hooks/start-music.sh)"
    ]
  },
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "/absolute/path/to/prompt-audio-notifier/hooks/start-music.sh",
            "timeout": 5
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"/absolute/path/to/prompt-audio-notifier/hooks/stop-sound.js\"",
            "timeout": 2
          }
        ]
      }
    ]
  }
}
```

**Important:** Replace `/absolute/path/to/prompt-audio-notifier` with the actual path.

**Step 4: Restart Claude Code**

Exit and restart Claude Code to load the hooks.

## Configuration

Edit `.claude-plugin/plugin.json` to customize settings:

```json
{
  "settings": {
    "enabled": true,
    "volume": 0.5,
    "shuffle": true,
    "delayBetweenTracks": 0,
    "debug": false
  }
}
```

### Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `enabled` | boolean | `true` | Enable or disable audio notifications |
| `volume` | number | `0.5` | Volume level (0.0 = silent, 1.0 = maximum) |
| `shuffle` | boolean | `true` | Shuffle playback order randomly (re-shuffles on each loop) |
| `delayBetweenTracks` | number | `0` | Delay in milliseconds between tracks (0 = no delay) |
| `debug` | boolean | `false` | Enable debug logging to stderr |

### Configuration Examples

**Lower the volume:**

```json
{
  "settings": {
    "volume": 0.2
  }
}
```

**Add delay between tracks (1 second):**

```json
{
  "settings": {
    "delayBetweenTracks": 1000
  }
}
```

**Disable shuffle (play in alphabetical order):**

```json
{
  "settings": {
    "shuffle": false
  }
}
```

**Temporarily disable:**

```json
{
  "settings": {
    "enabled": false
  }
}
```

**Enable debug mode (shows which tracks are playing):**

```json
{
  "settings": {
    "debug": true
  }
}
```

## Testing

Test the plugin standalone before using it with Claude Code:

```bash
npm test
```

or

```bash
node hooks/play-sound.js
```

This will start playing all audio files in the `sounds/` directory in a continuous loop. Press Ctrl+C to stop.

## Verification

After installing the plugin:

1. **Check plugin is loaded** (for Method 1):
   ```bash
   ls -la ~/.claude/plugins/prompt-audio-notifier
   ```

2. **Test manually**:
   ```bash
   cd prompt-audio-notifier
   node hooks/play-sound.js
   # Press Ctrl+C to stop
   ```

3. **Test with Claude Code**:
   - Open Claude Code in a new session
   - Submit any prompt
   - You should hear music start playing immediately
   - Submit another prompt - old music should stop and restart
   - Exit Claude Code - music should stop automatically

4. **Check hook execution** (enable debug mode first):
   - Set `"debug": true` in `.claude-plugin/plugin.json`
   - Check logs for hook execution messages

## Troubleshooting

### Hooks not triggering

**Problem:** Music doesn't play when submitting prompts.

**Solutions:**
1. **Verify hooks are in settings file**
   - Hooks must be in `.claude/settings.local.json` or `.claude/settings.json`
   - Separate `.claude/hooks.json` files are **NOT read by Claude Code**

2. **Check plugin manifest**
   - Ensure `.claude-plugin/plugin.json` contains `"hooks": "hooks/hooks.json"`

3. **Verify permissions**
   - Check `.claude/settings.local.json` has Bash permissions for node and the scripts

4. **Restart Claude Code**
   - Exit completely and start a new session

5. **Check for errors**
   - Enable debug mode: set `"debug": true` in plugin settings
   - Look for error messages in Claude Code output

### No sound plays

- Check that `enabled` is set to `true` in settings
- Verify that audio files exist in the `sounds/` directory
- Ensure `volume` is not set to `0`
- Check that your system audio is not muted
- Enable debug mode to see which files are being played
- Test standalone: `node hooks/play-sound.js`
- Check file permissions: `ls -la sounds/`

### No audio files found

- Make sure you have at least one audio file in the `sounds/` directory
- Verify the file has a supported extension: .wav, .mp3, .ogg, .flac, .m4a, .aac
- Check file permissions (files must be readable)
- Don't use spaces in filenames

### Sound too quiet or loud

- Adjust the `volume` setting (0.0-1.0 range)
- Check your system volume settings

### Music doesn't stop when submitting new prompt

**Problem:** Multiple music tracks playing simultaneously.

**Solutions:**
1. **Check stop hook is configured**
   - Verify `Stop` hook is in `.claude/settings.local.json`

2. **Manually stop all music**:
   ```bash
   killall -9 node afplay
   rm -f prompt-audio-notifier/.music-player.pid
   ```

3. **Test stop script**:
   ```bash
   node prompt-audio-notifier/hooks/stop-sound.js
   ```

### Permission denied errors

```bash
chmod +x prompt-audio-notifier/hooks/start-music.sh
chmod +x prompt-audio-notifier/hooks/stop-sound.js
chmod +x prompt-audio-notifier/hooks/play-sound-background.js
```

### How to stop the looping music manually

```bash
# Find the process
ps aux | grep play-sound

# Kill it
killall node afplay

# Or use the stop script
node prompt-audio-notifier/hooks/stop-sound.js
```

## How It Works

### Hook Flow

1. **UserPromptSubmit Hook** - Triggered when you submit a prompt to Claude Code
2. **start-music.sh** - Runs the startup script:
   - Calls `stop-sound.js` to kill any existing music player
   - Starts `play-sound-background.js` in background using `nohup`
   - Waits 0.5s for PID file to be written
   - Exits (music continues in background)

3. **play-sound-background.js** - Background music player:
   - Writes its PID to `.music-player.pid`
   - Scans `sounds/` directory for audio files
   - Shuffles playlist (if enabled) using Fisher-Yates algorithm
   - Plays tracks sequentially using `sound-play` library
   - Re-shuffles and loops indefinitely

4. **Stop Hook** - Triggered when Claude Code exits
   - Calls `stop-sound.js` to clean up
   - Reads PID from `.music-player.pid`
   - Kills the process tree (including afplay/mpg123 children)
   - Removes PID file

### Process Management

- **Background execution:** Music runs as detached process using `nohup`
- **PID tracking:** Process ID stored in `.music-player.pid` for cleanup
- **Process tree killing:** Stop script kills parent node process and all child audio processes
- **Automatic cleanup:** Stop hook ensures no orphaned processes when exiting Claude Code

## Customization Ideas

- Create a playlist of focus music for deep work sessions
- Use lofi beats or ambient sounds for coding sessions
- Add multiple short notification sounds for variety
- Create themed playlists (energetic morning music, calm evening sounds)
- Use the `delayBetweenTracks` setting to add breathing room between songs
- Mix instrumental tracks with nature sounds for a custom ambiance
- Swap out sounds by replacing files in the `sounds/` directory

## Requirements

- Node.js >= 14.0.0
- Claude Code CLI
- Audio playback capability (standard on macOS, Windows, Linux)

## License

MIT

## Support

For issues, questions, or contributions, please visit the repository or contact the author.

## Credits

Built using:
- [sound-play](https://www.npmjs.com/package/sound-play) - Cross-platform audio playback library
- [Claude Code](https://code.claude.com/) - AI-powered CLI tool by Anthropic
