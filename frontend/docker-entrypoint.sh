#!/bin/sh
set -eu
# Expose VITE_* container env to the browser as window.__ENV__.
{
  printf 'window.__ENV__ = {'
  env | grep '^VITE_' | while IFS='=' read -r k v; do
    printf '%s:"%s",' "$k" "$(printf '%s' "$v" | sed 's/\\/\\\\/g; s/"/\\"/g')"
  done
  printf '};\n'
} > /usr/share/nginx/html/env.js
