#!/bin/sh
set -eu
cd "$(dirname "$0")"

output=${1:-dist}
mkdir -p "$output"
cp src/catnap.html "$output/index.html"
cp src/*.js src/*.png "$output/"
