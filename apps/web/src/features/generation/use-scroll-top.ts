import { useEffect } from 'react'

// A Studio step is state, not a route, so the scroll area would keep the position of the previous step (the form after
// pressing Generate). Start every new step at the top, where its title and progress are.
export function useScrollTopOnStepChange(step: string) {
  useEffect(() => {
    document.querySelector<HTMLElement>('[data-studio-scroll]')?.scrollTo({ top: 0 })
  }, [step])
}
