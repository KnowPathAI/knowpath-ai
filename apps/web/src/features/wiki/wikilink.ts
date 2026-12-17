export function wikilinkAt(content: string, cursor: number) {
  const match = content.slice(0, cursor).match(/\[\[([^\]\n]*)$/)
  return match ? { start: cursor - match[0].length, end: cursor, query: match[1] } : null
}

export function insertWikilink(content: string, range: { start: number; end: number }, title: string) {
  const link = `[[${title}]]`
  const suffix = content.slice(range.end).replace(/^\]\]/, '')
  return { content: content.slice(0, range.start) + link + suffix, cursor: range.start + link.length }
}
