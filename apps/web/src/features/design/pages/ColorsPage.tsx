import { Block, DocPage } from './Block'

const SWATCHES = [
  ['background', 'bg-background border'],
  ['surface', 'bg-surface border'],
  ['rail', 'bg-rail'],
  ['selected', 'bg-selected'],
  ['primary', 'bg-primary'],
  ['primary-soft', 'bg-primary-soft'],
  ['ink', 'bg-ink'],
  ['success', 'bg-success'],
  ['warning', 'bg-warning'],
  ['danger', 'bg-danger'],
  ['type-entity', 'bg-type-entity'],
  ['type-concept', 'bg-type-concept'],
  ['type-source', 'bg-type-source'],
  ['type-query', 'bg-type-query'],
  ['type-overview', 'bg-type-overview'],
  ['type-other', 'bg-type-other'],
] as const

export function ColorsPage() {
  return (
    <DocPage title="Colors" description="Tokens from styles/tokens.css. Never write a hex value in a component.">
      <Block title="Palette">
        <div className="grid grid-cols-4 gap-3 lg:grid-cols-8">
          {SWATCHES.map(([name, cls]) => (
            <div key={name}>
              <div className={`h-12 rounded-lg ${cls}`} />
              <p className="mt-1 truncate text-xs text-muted-foreground">{name}</p>
            </div>
          ))}
        </div>
      </Block>
    </DocPage>
  )
}
