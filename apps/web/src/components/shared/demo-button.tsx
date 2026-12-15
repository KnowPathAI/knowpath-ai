import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDemo } from '@/stores/demo'
import { useT } from '@/i18n'
export function DemoButton({ large = false }: { large?: boolean }) {
  const t = useT(),
    navigate = useNavigate(),
    set = useDemo((s) => s.setRole)
  return (
    <Button
      size={large ? 'lg' : 'default'}
      onClick={() => {
        set('Learner')
        navigate('/app/w/ml/overview')
      }}
    >
      {t('tryDemo')}
      <ArrowRight size={16} />
    </Button>
  )
}
