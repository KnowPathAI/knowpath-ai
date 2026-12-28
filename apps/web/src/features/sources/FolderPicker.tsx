import { useState } from 'react'
import { Folder, FolderOpen, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { root } from '@/mocks/sources'
import { childrenOf, useLibrary } from './library'
import { NewFolder } from './NewFolder'

export function FolderPicker() {
  const { folder, folders, setFolder } = useLibrary()
  const [open, setOpen] = useState(false)
  const [selected, select] = useState(folder)
  function branch(path: string) {
    const Icon = path === selected ? FolderOpen : Folder
    const children = childrenOf(folders, path)
    return (
      <li key={path}>
        <Button
          variant={path === selected ? 'soft' : 'ghost'}
          aria-pressed={path === selected}
          className="h-auto w-full justify-start py-2 text-left wrap-anywhere whitespace-normal"
          onClick={() => select(path)}
        >
          <Icon />
          {path.split('/').at(-1)}
        </Button>
        {children.length > 0 && <ul className="ml-4 border-l pl-2">{children.map(branch)}</ul>}
      </li>
    )
  }
  return (
    <div className="grid min-w-0 gap-1.5">
      <span className="text-sm font-medium">Folder</span>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          select(folder)
          setOpen(next)
        }}
      >
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="max-w-full min-w-0 justify-between sm:w-80"
            aria-label={'Choose folder: ' + folder}
          >
            <span className="truncate">{folder.split('/').join(' / ')}</span>
            <ChevronDown />
          </Button>
        </DialogTrigger>
        <DialogContent title="Choose folder" description="Select a destination for the next upload.">
          <ul className="max-h-[40dvh] overflow-auto">{branch(root)}</ul>
          <p className="my-4 text-sm wrap-anywhere text-muted-foreground">{selected.split('/').join(' / ')}</p>
          <div className="flex flex-wrap justify-between gap-2">
            <NewFolder parent={selected} onCreated={select} />
            <Button
              onClick={() => {
                setFolder(selected)
                setOpen(false)
              }}
            >
              Use folder
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
