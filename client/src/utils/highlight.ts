export interface TextPart {
  text: string;
  match: boolean;
}

function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function highlightParts(text: string, query: string): TextPart[] {
  const characters = Array.from(text);
  const origin: number[] = [];
  let folded = '';

  characters.forEach((character, index) => {
    const part = fold(character);
    for (let i = 0; i < part.length; i++) {
      folded += part[i];
      origin.push(index);
    }
  });

  const marked = new Set<number>();
  for (const token of fold(query).split(/\s+/).filter(Boolean)) {
    const start = folded.indexOf(token);
    if (start >= 0) {
      for (let i = start; i < start + token.length; i++) {
        marked.add(origin[i]);
      }
    }
  }

  const parts: TextPart[] = [];
  characters.forEach((character, index) => {
    const match = marked.has(index);
    const last = parts[parts.length - 1];
    if (last && last.match === match) {
      last.text += character;
    } else {
      parts.push({ text: character, match });
    }
  });

  return parts;
}
