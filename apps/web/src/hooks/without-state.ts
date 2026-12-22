// For setSearchParams: keeps every query parameter except the mock `state`.
export function withoutState(current: URLSearchParams) {
  const next = new URLSearchParams(current)
  next.delete('state')
  return next
}
