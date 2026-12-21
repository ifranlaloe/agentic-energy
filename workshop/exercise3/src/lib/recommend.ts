import type { Offer, PlanKey } from '../data/offers'
import type { ContractComfort, Priority } from '../data/recommendation'
import { formatEuro } from './format'

type PriorityNeedingContract = 'predictable' | 'renewable'

export type Answers =
  | { priority: Exclude<Priority, PriorityNeedingContract> }
  | { priority: PriorityNeedingContract; contract: ContractComfort }

export type Recommendation =
  | { kind: 'plan'; planId: PlanKey; reason: string; tradeOffs: string[] }
  | { kind: 'undecided'; reason: string; tradeOffs: string[] }

type Plans = Record<PlanKey, Offer>

const prioritiesNeedingContract: Priority[] = ['predictable', 'renewable']

const contractConcern: Record<ContractComfort, string> = {
  yes: "you're comfortable with a 1-year contract",
  no: "you're not comfortable with a 1-year contract",
  unsure: "you're not sure about a 1-year contract",
}

export function needsContractAnswer(priority: Priority): priority is PriorityNeedingContract {
  return prioritiesNeedingContract.includes(priority)
}

export function toAnswers(
  priority: Priority | null,
  contract: ContractComfort | null
): Answers | null {
  if (!priority) return null
  if (!needsContractAnswer(priority)) return { priority }
  return contract ? { priority, contract } : null
}

export function recommend(answers: Answers, offers: Offer[]): Recommendation {
  const plans = indexById(offers)
  switch (answers.priority) {
    case 'predictable':
      return predictable(plans, answers.contract)
    case 'renewable':
      return renewable(plans, answers.contract)
    case 'flexible':
      return flexible(plans)
    case 'lowPrice':
      return lowPrice(plans)
  }
}

function indexById(offers: Offer[]): Plans {
  return Object.fromEntries(offers.map((offer) => [offer.id, offer])) as Plans
}

function plan(planId: PlanKey, reason: string, tradeOffs: string[]): Recommendation {
  return { kind: 'plan', planId, reason, tradeOffs }
}

function undecided(reason: string, tradeOffs: string[]): Recommendation {
  return { kind: 'undecided', reason, tradeOffs }
}

function predictable({ flex, zeker, groen }: Plans, contract: ContractComfort): Recommendation {
  if (contract !== 'yes') {
    return undecided(
      `You told us predictable monthly costs matter to you, but ${contractConcern[contract]}. A fixed price comes with a 1-year contract, so these point in different directions and we won't pick for you.`,
      [
        `${zeker.name} and ${groen.name} fix your price for a year, with an exit fee of ${zeker.earlyExitFee} if you leave early.`,
        `${flex.name} has no contract and no exit fee, but its price follows the market and can change.`,
      ]
    )
  }
  return plan(
    'zeker',
    `You told us predictable monthly costs matter to you and ${contractConcern[contract]}. ${zeker.name} fixes your price for the whole year, so your bill stays the same.`,
    [
      `If market prices fall significantly, you would not benefit, unlike on ${flex.name}, where the price follows the market.`,
      `Leaving before the year ends costs an exit fee of ${zeker.earlyExitFee}.`,
      `${groen.name} has the same fixed price and term with renewable electricity, at an estimated ${formatEuro(groen.estimatedMonthly)} a month instead of ${formatEuro(zeker.estimatedMonthly)}.`,
    ]
  )
}

function renewable({ flex, zeker, groen }: Plans, contract: ContractComfort): Recommendation {
  if (contract !== 'yes') {
    return undecided(
      `You told us renewable electricity matters to you, but ${contractConcern[contract]}. ${groen.name} is our only renewable plan and it has a 1-year contract, so these point in different directions and we won't pick for you.`,
      [
        `${groen.name}: 100% renewable electricity and a price fixed for a year, with an exit fee of ${groen.earlyExitFee} if you leave early.`,
        `${flex.name}: no contract and no exit fee, but the price follows the market and the electricity is not renewable.`,
      ]
    )
  }
  return plan(
    'groen',
    `You told us renewable electricity matters to you and ${contractConcern[contract]}. ${groen.name} is the only plan with 100% renewable electricity, backed by a verified certificate, at a price fixed for the year.`,
    [
      `${groen.name} costs an estimated ${formatEuro(groen.estimatedMonthly)} a month, against ${formatEuro(zeker.estimatedMonthly)} for ${zeker.name}, which has the same fixed price and term without renewable sourcing.`,
      `Leaving before the year ends costs an exit fee of ${groen.earlyExitFee}.`,
      `${flex.name} has no contract, but its price follows the market and its electricity is not renewable.`,
    ]
  )
}

function flexible({ flex, zeker, groen }: Plans): Recommendation {
  return plan(
    'flex',
    `You told us being free to leave or change plan matters to you. ${flex.name} has no fixed term and no exit fee, so you can leave at any time.`,
    [
      'The price follows the market, so it can be higher in expensive periods.',
      `${zeker.name} and ${groen.name} fix your price for a year, but leaving early costs an exit fee of ${zeker.earlyExitFee}.`,
      `The electricity is not renewable, unlike ${groen.name}.`,
    ]
  )
}

function lowPrice({ flex, zeker, groen }: Plans): Recommendation {
  return undecided(
    "A low monthly price matters to you. We don't recommend a plan on price alone, because the estimates are based on average usage and your actual cost depends on how much you use.",
    [
      `${zeker.name} has the lowest estimated monthly cost at ${formatEuro(zeker.estimatedMonthly)}, with a 1-year contract and an exit fee of ${zeker.earlyExitFee}.`,
      `${flex.name} is estimated at ${formatEuro(flex.estimatedMonthly)}, but its price follows the market, so it can end up cheaper or more expensive.`,
      `${groen.name} is estimated at ${formatEuro(groen.estimatedMonthly)} and is the only plan with renewable electricity.`,
    ]
  )
}
