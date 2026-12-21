import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { MESSAGES } from '../../data/messages'
import type { Offer } from '../../data/offers'
import type { PlanSwitchStatus } from '../../lib/usePlanSwitch'

interface ConfirmSelectionBarProps {
  plan: Offer
  status: PlanSwitchStatus
  onCancel: () => void
  onConfirm: () => void
}

function SwitchProblem({ status }: { status: PlanSwitchStatus }) {
  if (status === 'login-required')
    return (
      <p role="alert" className="text-sm text-red-700 mt-1">
        {MESSAGES.loginToSwitch}.{' '}
        <Link to="/login" className="font-medium underline">
          Log in
        </Link>
      </p>
    )
  if (status === 'failed')
    return (
      <p role="alert" className="text-sm text-red-700 mt-1">
        {MESSAGES.requestFailed}
      </p>
    )
  return null
}

export function ConfirmSelectionBar({
  plan,
  status,
  onCancel,
  onConfirm,
}: ConfirmSelectionBarProps) {
  const submitting = status === 'submitting'

  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center gap-4 p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="flex-1">
        <p className="font-semibold text-slate-900">
          You've selected <span className="text-brand-700">{plan.name}</span>
        </p>
        <p className="text-sm text-slate-500 mt-0.5">
          Ready to confirm? We'll switch you to this plan.
        </p>
        <SwitchProblem status={status} />
      </div>
      <div className="flex gap-3 shrink-0">
        <Button variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={onConfirm} disabled={submitting}>
          {submitting ? 'Confirming…' : 'Confirm selection'}
        </Button>
      </div>
    </div>
  )
}
