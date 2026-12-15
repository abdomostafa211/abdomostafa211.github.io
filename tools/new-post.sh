#!/usr/bin/env bash
# Create a new post from the template.
#   tools/new-post.sh my-post-slug
set -euo pipefail
slug="${1:-}"
if [ -z "$slug" ]; then
  echo "usage: tools/new-post.sh my-post-slug" >&2
  exit 1
fi
slug=$(printf '%s' "$slug" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd 'a-z0-9-')
file="posts/$(date +%Y-%m-%d)-${slug}.md"
if [ -e "$file" ]; then
  echo "$file already exists" >&2
  exit 1
fi
sed "s/^date: .*/date: $(date +%Y-%m-%d)/" templates/post-template.md > "$file"
echo "created $file"
echo "open it, fill in both <!-- EN --> and <!-- AR --> sections, then:"
echo "  node build.js && git add -A && git commit -m 'new post' && git push"
