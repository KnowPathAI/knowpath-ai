export function CodeBlock({ children }: { children: string }) {
  return <pre className="overflow-x-auto rounded-xl bg-rail p-4 font-mono text-xs leading-relaxed">{children}</pre>
}
