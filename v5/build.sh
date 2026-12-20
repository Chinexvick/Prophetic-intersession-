#!/bin/sh
# Cloudflare Pages build: publish only the website files (not the functions source or config)
rm -rf dist && mkdir dist
cp -r *.html assets robots.txt dist/
[ -f _headers ] && cp _headers dist/
echo "built $(ls dist | wc -l) entries"
