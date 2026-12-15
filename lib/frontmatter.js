// A small YAML reader for post front matter.
// It understands exactly what a post needs: text, quoted text, inline lists,
// dash lists, and | or > block text. Anything fancier is not needed here.

const unquote = (v) => {
  v = v.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
};

const inlineList = (v) => {
  const inner = v.trim().replace(/^\[/, '').replace(/\]$/, '');
  if (!inner.trim()) return [];
  return inner
    .split(',')
    .map((s) => unquote(s))
    .filter((s) => s.length > 0);
};

export function parseYaml(text) {
  const out = {};
  const lines = text.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || /^\s*#/.test(line)) {
      i += 1;
      continue;
    }

    const m = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!m) {
      i += 1;
      continue;
    }

    const key = m[1];
    const rest = m[2];

    // Block text: key: | or key: >
    if (rest === '|' || rest === '>' || rest === '|-' || rest === '>-') {
      const collected = [];
      i += 1;
      while (i < lines.length && (/^\s{2,}/.test(lines[i]) || !lines[i].trim())) {
        collected.push(lines[i].replace(/^\s{2}/, ''));
        i += 1;
      }
      const joined = rest.startsWith('|') ? collected.join('\n') : collected.join(' ');
      out[key] = joined.trim();
      continue;
    }

    // Dash list on following lines.
    if (!rest.trim()) {
      const collected = [];
      let j = i + 1;
      let sawItem = false;
      while (j < lines.length) {
        const l = lines[j];
        if (/^\s*-\s+/.test(l)) {
          collected.push(unquote(l.replace(/^\s*-\s+/, '')));
          sawItem = true;
          j += 1;
        } else if (!l.trim() || /^\s*#/.test(l)) {
          j += 1;
        } else {
          break;
        }
      }
      out[key] = sawItem ? collected : '';
      i = sawItem ? j : i + 1;
      continue;
    }

    // Inline list.
    if (/^\[.*\]$/.test(rest.trim())) {
      out[key] = inlineList(rest);
      i += 1;
      continue;
    }

    const value = unquote(rest);
    if (value === 'true') out[key] = true;
    else if (value === 'false') out[key] = false;
    else if (value === 'null' || value === '~') out[key] = '';
    else out[key] = value;
    i += 1;
  }

  return out;
}

export function splitFrontMatter(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!m) return { data: {}, body: raw };
  return { data: parseYaml(m[1]), body: raw.slice(m[0].length) };
}
