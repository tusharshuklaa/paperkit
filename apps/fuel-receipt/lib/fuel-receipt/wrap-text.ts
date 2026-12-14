// Greedy word wrap; words longer than a line are split.
export function wrapText(text: string, columns: number): string[] {
  if (!text.trim()) return [];
  return text.split(/\r\n?|\n/).flatMap((line) => (line.trim() ? wrapLine(line, columns) : ['']));
}

function wrapLine(text: string, columns: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.trim().split(/\s+/)) {
    let rest = word;
    while (rest.length > columns) {
      if (line) {
        lines.push(line);
        line = '';
      }
      lines.push(rest.slice(0, columns));
      rest = rest.slice(columns);
    }
    if (line && line.length + 1 + rest.length > columns) {
      lines.push(line);
      line = rest;
    } else {
      line = line ? `${line} ${rest}` : rest;
    }
  }
  if (line) lines.push(line);
  return lines;
}
