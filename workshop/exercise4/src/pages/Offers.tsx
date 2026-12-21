import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardHeader, CardBody } from '../components/ui/Card'
import { SkeletonCard } from '../components/ui/Skeleton'
import { OfferCard } from '../components/offers/OfferCard'
import { ComparisonTable } from '../components/offers/ComparisonTable'
import { PlanFinder } from '../components/offers/PlanFinder'
import { ConfirmSelectionBar } from '../components/offers/ConfirmSelectionBar'
import { PlanConfirmation } from '../components/offers/PlanConfirmation'
import { useAsync } from '../lib/useAsync'
import { usePlanSwitch } from '../lib/usePlanSwitch'
import { getOffers } from '../lib/api'
import type { PlanKey } from '../data/offers'

export function Offers() {
  const { status, data: offers } = useAsync(getOffers)
  const [selected, setSelected] = useState<PlanKey | null>(null)
  const planSwitch = usePlanSwitch()
  const selectedPlan = offers?.find((offer) => offer.id === selected)

  const selectPlan = (planId: PlanKey | null) => {
    planSwitch.reset()
    setSelected(planId)
  }

  const choosePlan = (planId: PlanKey) => {
    selectPlan(planId)
    document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })
  }

  if (planSwitch.status === 'switched' && selectedPlan)
    return <PlanConfirmation plan={selectedPlan} onBack={() => selectPlan(null)} />

  return (
    <div className="bg-slate-50 min-h-screen">
      <Container className="py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <PageHeader
          title="Energy plans"
          description="Compare our three plans and choose the one that fits your situation."
        />

        {/* ── Offer cards ─────────────────────────────────────── */}
        {status === 'loading' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <SkeletonCard className="h-80" />
            <SkeletonCard className="h-80" />
            <SkeletonCard className="h-80" />
          </div>
        )}

        {status === 'success' && (
          <>
            <PlanFinder offers={offers} onChoose={choosePlan} />

            <div id="plans" className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {offers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  selected={selected === offer.id}
                  onSelect={selectPlan}
                />
              ))}
            </div>

            {/* ── Confirm selection ─────────────────────────── */}
            {selectedPlan && (
              <ConfirmSelectionBar
                plan={selectedPlan}
                status={planSwitch.status}
                onCancel={() => selectPlan(null)}
                onConfirm={() => planSwitch.confirm(selectedPlan.id)}
              />
            )}

            {/* ── Full comparison table ─────────────────────── */}
            <Card className="mt-8">
              <CardHeader>
                <h2 className="text-lg font-semibold text-slate-900">Side-by-side comparison</h2>
              </CardHeader>
              <CardBody>
                <ComparisonTable offers={offers} />
              </CardBody>
            </Card>

            {/* ── Pricing note ─────────────────────────────── */}
            <p className="mt-4 text-xs text-slate-400 text-center">
              Estimated monthly costs are based on average household consumption of 3,000 kWh/year
              and are illustrative only. Actual costs depend on your usage.
            </p>
          </>
        )}
      </Container>
    </div>
  )
}
