#!/usr/bin/env bash
# Create a new blog post with the correct filename and front matter.
#
# Usage:
#   tools/new-post.sh "My Post Title" "Writeups" "tryhackme osint"
#
#   $1  Post title (required)
#   $2  Main category: "Lab Solutions" | "Writeups" | "Articles" (required)
#   $3  Tags, space-separated (optional)
#
# The file is created in _posts/ and opens as a draft you can edit right away.

set -euo pipefail

TITLE="${1:?Usage: new-post.sh \"Title\" \"Category\" \"tags...\"}"
CATEGORY="${2:?Main category required: Lab Solutions | Writeups | Articles}"
TAGS="${3:-}"

case "$CATEGORY" in
  "Lab Solutions"|"Writeups"|"Articles") ;;
  *) echo "Category must be one of: Lab Solutions | Writeups | Articles" >&2; exit 1 ;;
esac

DATE=$(date +%F)
SLUG=$(echo "$TITLE" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')
FILE="_posts/${DATE}-${SLUG}.md"

if [ -f "$FILE" ]; then
  echo "Already exists: $FILE" >&2
  exit 1
fi

TAGS_YAML=""
if [ -n "$TAGS" ]; then
  TAGS_YAML="[$(echo "$TAGS" | tr ' ' '\n' | paste -sd, - | sed 's/,/, /g')]"
fi

cat > "$FILE" <<EOF
---
layout: post
title: "${TITLE}"
date: ${DATE} $(date +'%H:%M:%S %z')
categories: [${CATEGORY}]
tags: ${TAGS_YAML:-[]}
---

Write the intro here.
EOF

echo "Created $FILE"
