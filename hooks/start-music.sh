#!/bin/bash

# Get script directory
SCRIPT_DIR="$(dirname "$0")"

# Stop any existing music player
node "$SCRIPT_DIR/stop-sound.js" 2>&1

# Start new music player in background, properly detached
(nohup node "$SCRIPT_DIR/play-sound-background.js" > /dev/null 2>&1 &)

# Give it a moment to write PID file
sleep 0.5

exit 0
