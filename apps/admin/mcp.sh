#!/usr/bin/env bash
# Starts the MCP server with Node 26, also when the agent that runs this has an older one.
cd "$(dirname "$0")" || exit 1
major() { node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0; }
if [ "$(major)" -lt 26 ] && [ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]; then
  . "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use
  nvm use 26 >/dev/null 2>&1
fi
if [ "$(major)" -lt 26 ]; then
  echo 'ricelnese needs Node 26.' >&2
  exit 1
fi
exec node server/mcp.ts
