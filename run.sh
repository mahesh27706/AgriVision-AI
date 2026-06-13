#!/usr/bin/env bash
set -euo pipefail

# Run both backend + frontend in the same terminal.
# Ctrl+C -> SIGINT -> start.js cleanup -> kills both child processes.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "Starting AgriVision AI (backend + frontend)..."
node ./start.js

