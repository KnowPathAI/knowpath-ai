export type FileRejection = { file: File; reason: string }

export function selectFiles(
  files: File[],
  { accept = '', maxBytes, maxFiles }: { accept?: string; maxBytes?: number; maxFiles?: number },
) {
  const accepted: File[] = []
  const rejected: FileRejection[] = []
  const formats = accept
    .split(',')
    .map((format) => format.trim().toLowerCase())
    .filter(Boolean)
  for (const file of files) {
    const type = file.type.toLowerCase()
    const matches =
      !formats.length ||
      formats.some((format) =>
        format.startsWith('.')
          ? file.name.toLowerCase().endsWith(format)
          : format.endsWith('/*')
            ? type.startsWith(format.slice(0, -1))
            : type === format,
      )
    const reason = !matches
      ? 'File type is not supported.'
      : maxBytes !== undefined && file.size > maxBytes
        ? 'File exceeds the size limit.'
        : maxFiles !== undefined && accepted.length >= maxFiles
          ? 'Too many files selected.'
          : undefined
    if (reason) rejected.push({ file, reason })
    else accepted.push(file)
  }
  return { accepted, rejected }
}
