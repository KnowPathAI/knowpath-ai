import * as React from 'react'

export function EditorColumns({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="grid flex-1 grid-cols-1 gap-8 overflow-y-auto p-6 lg:grid-cols-2">
      <div className="grid min-w-0 content-start gap-5">{left}</div>
      <div className="grid min-w-0 content-start gap-5">{right}</div>
    </div>
  )
}
