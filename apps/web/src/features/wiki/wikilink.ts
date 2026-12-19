export function wikilinkAt(content: string, cursor: number) {
  const match = content.slice(0, cursor).match(/\[\[([^\]\n]*)$/)
  return match ? { start: cursor - match[0].length, end: cursor, query: match[1] } : null
}

export function insertWikilink(content: string, range: { start: number; end: number }, title: string) {
  const link = `[[${title}]]`
  // Only consume an existing closing pair in this link, never a later link or line.
  const closing = content.slice(range.end).match(/^[^[\]\r\n]*\]\]/)
  const suffix = content.slice(range.end + (closing?.[0].length ?? 0))
  return { content: content.slice(0, range.start) + link + suffix, cursor: range.start + link.length }
}
