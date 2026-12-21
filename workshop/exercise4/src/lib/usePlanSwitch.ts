import { useState } from 'react'
import { isApiErrorWithStatus, switchPlan } from './api'
import type { PlanKey } from '../data/offers'

export type PlanSwitchStatus = 'idle' | 'submitting' | 'login-required' | 'failed' | 'switched'

export function usePlanSwitch() {
  const [status, setStatus] = useState<PlanSwitchStatus>('idle')

  const confirm = async (plan: PlanKey) => {
    if (status === 'submitting') return
    setStatus('submitting')
    try {
      await switchPlan(plan)
      setStatus('switched')
    } catch (error) {
      setStatus(isApiErrorWithStatus(error, 401) ? 'login-required' : 'failed')
    }
  }

  const reset = () => setStatus('idle')

  return { status, confirm, reset }
}
