#!/bin/sh
set -eu

# Fails the container start when a key in runtime.env.example is unset.
cp /opt/import-meta-env/import-meta-env.js /tmp/import-meta-env.js
bun /opt/import-meta-env/cli.js --disposable \
  -x /opt/import-meta-env/runtime.env.example \
  -p /tmp/import-meta-env.js
