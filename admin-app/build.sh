#!/bin/sh
rm -rf dist && mkdir dist
cp -r admin robots.txt _headers _redirects dist/
echo "built $(ls dist | wc -l) entries"
