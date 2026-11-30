#!/bin/sh
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm install
exec node index.js
