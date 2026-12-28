export type DiffLine = { before?: string; after?: string; kind: 'same' | 'added' | 'removed' }

export function revisionDiff(before: string, after: string): DiffLine[] {
  const left = before.split('\n')
  const right = after.split('\n')
  // Prefix/suffix alignment avoids quadratic memory for long Markdown drafts.
  let prefix = 0
  while (prefix < left.length && prefix < right.length && left[prefix] === right[prefix]) prefix++
  let suffix = 0
  while (
    suffix < left.length - prefix &&
    suffix < right.length - prefix &&
    left[left.length - 1 - suffix] === right[right.length - 1 - suffix]
  )
    suffix++
  return [
    ...left.slice(0, prefix).map((line): DiffLine => ({ before: line, after: line, kind: 'same' })),
    ...left.slice(prefix, left.length - suffix).map((line): DiffLine => ({ before: line, kind: 'removed' })),
    ...right.slice(prefix, right.length - suffix).map((line): DiffLine => ({ after: line, kind: 'added' })),
    ...left.slice(left.length - suffix).map((line): DiffLine => ({ before: line, after: line, kind: 'same' })),
  ]
}
