import { CheckCircle } from 'lucide-react'
import { Container } from '../ui/Container'
import { formatEuro } from '../../lib/format'
import type { Offer } from '../../data/offers'

interface PlanConfirmationProps {
  plan: Offer
  onBack: () => void
}

export function PlanConfirmation({ plan, onBack }: PlanConfirmationProps) {
  return (
    <div className="bg-slate-50 min-h-screen">
      <Container className="py-16 text-center max-w-xl mx-auto">
        <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">You've chosen {plan.name}</h1>
        <p className="mt-2 text-slate-500">
          Great choice. We'll process your switch and send a confirmation by email.
        </p>
        <div className="mt-6 p-4 bg-white rounded-xl border border-slate-200 text-left">
          <p className="text-sm text-slate-500">Selected plan</p>
          <p className="font-semibold text-slate-900 text-lg">
            {plan.name} — {plan.tagline}
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Est. {formatEuro(plan.estimatedMonthly)}/month · {plan.contractPeriod}
          </p>
        </div>
        <button className="mt-6 text-sm text-brand-600 hover:underline" onClick={onBack}>
          ← Back to plans
        </button>
      </Container>
    </div>
  )
}
