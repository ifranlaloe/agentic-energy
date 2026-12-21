import { useState } from 'react'
import { Button } from '../ui/Button'
import { Card, CardBody, CardHeader } from '../ui/Card'
import { RadioCard } from '../ui/RadioCard'
import {
  contractQuestion,
  priorityQuestion,
  type ContractComfort,
  type Priority,
  type Question,
} from '../../data/recommendation'
import type { Offer, PlanKey } from '../../data/offers'
import { needsContractAnswer, recommend, toAnswers, type Recommendation } from '../../lib/recommend'

interface PlanFinderProps {
  offers: Offer[]
  onChoose: (planId: PlanKey) => void
}

export function PlanFinder({ offers, onChoose }: PlanFinderProps) {
  const [priority, setPriority] = useState<Priority | null>(null)
  const [contract, setContract] = useState<ContractComfort | null>(null)
  const answers = toAnswers(priority, contract)

  const startOver = () => {
    setPriority(null)
    setContract(null)
  }

  return (
    <Card className="mb-8">
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-900">Not sure which plan fits?</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tell us what matters to you and we'll show how the plans compare for you. You can always
          compare all plans below.
        </p>
      </CardHeader>
      <CardBody className="space-y-6">
        <QuestionGroup
          name="priority"
          question={priorityQuestion}
          value={priority}
          onChange={setPriority}
        />
        {priority && needsContractAnswer(priority) && (
          <QuestionGroup
            name="contract"
            question={contractQuestion}
            value={contract}
            onChange={setContract}
          />
        )}
        <div aria-live="polite">
          {answers && (
            <Result
              recommendation={recommend(answers, offers)}
              offers={offers}
              onChoose={onChoose}
              onStartOver={startOver}
            />
          )}
        </div>
      </CardBody>
    </Card>
  )
}

interface QuestionGroupProps<T extends string> {
  name: string
  question: Question<T>
  value: T | null
  onChange: (value: T) => void
}

function QuestionGroup<T extends string>({
  name,
  question,
  value,
  onChange,
}: QuestionGroupProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-slate-900">{question.title}</legend>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.choices.map((choice) => (
          <RadioCard
            key={choice.value}
            name={name}
            value={choice.value}
            label={choice.label}
            description={choice.description}
            checked={value === choice.value}
            onChange={() => onChange(choice.value)}
          />
        ))}
      </div>
    </fieldset>
  )
}

interface ResultProps {
  recommendation: Recommendation
  offers: Offer[]
  onChoose: (planId: PlanKey) => void
  onStartOver: () => void
}

function Result({ recommendation, offers, onChoose, onStartOver }: ResultProps) {
  const offer =
    recommendation.kind === 'plan' ? offers.find((o) => o.id === recommendation.planId) : undefined

  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50 p-5">
      <h3 className="font-semibold text-slate-900">
        {offer ? `Based on your answers: ${offer.name}` : "We can't pick one plan for you"}
      </h3>
      <p className="mt-2 text-sm text-slate-700">{recommendation.reason}</p>
      <h4 className="mt-4 text-sm font-medium text-slate-900">Worth weighing</h4>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
        {recommendation.tradeOffs.map((tradeOff) => (
          <li key={tradeOff}>{tradeOff}</li>
        ))}
      </ul>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        {offer && <Button onClick={() => onChoose(offer.id)}>Choose {offer.name}</Button>}
        <Button variant="outline" onClick={onStartOver}>
          Start over
        </Button>
      </div>
      <p className="mt-4 text-xs text-slate-500">
        {offer
          ? 'You can compare all three plans below and choose any of them.'
          : 'Compare the three plans below and choose the one that suits you.'}
      </p>
    </div>
  )
}
