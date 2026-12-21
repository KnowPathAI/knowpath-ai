import { ScaffoldPage } from '@/components/shared/scaffold-page'

// Owner: Nguyen (SCRUM-308)
export function McpTokensPage() {
  return (
    <ScaffoldPage
      title="MCP tokens"
      description="Tokens that let external tools read or write the wiki."
      screens={[
        { name: 'Token list', note: 'ApiKeyRow per token with scope badge (read-only or read-write)' },
        { name: 'Create token', note: 'Dialog with name and scope; show the secret once' },
        { name: 'Revoke', note: 'confirm, then remove the row' },
      ]}
      uses={['ApiKeyRow', 'Dialog', 'Field', 'RadioGroup', 'Badge', 'CodeBlock']}
      doc="docs/ui/qa-admin.md"
    />
  )
}
