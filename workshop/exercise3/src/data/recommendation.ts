export type Priority = 'predictable' | 'renewable' | 'flexible' | 'lowPrice'
export type ContractComfort = 'yes' | 'no' | 'unsure'

export interface Choice<T extends string> {
  value: T
  label: string
  description: string
}

export interface Question<T extends string> {
  title: string
  choices: Choice<T>[]
}

export const priorityQuestion: Question<Priority> = {
  title: 'What matters most to you?',
  choices: [
    {
      value: 'predictable',
      label: 'Knowing what I pay each month',
      description: 'The price stays the same, so your bill holds no surprises.',
    },
    {
      value: 'renewable',
      label: 'Using renewable electricity',
      description: 'Your electricity comes from renewable sources.',
    },
    {
      value: 'flexible',
      label: 'Being free to leave or change plan',
      description: 'No contract that ties you down.',
    },
    {
      value: 'lowPrice',
      label: 'A low monthly price',
      description: 'You want to keep your monthly costs down.',
    },
  ],
}

export const contractQuestion: Question<ContractComfort> = {
  title: 'Are you comfortable with a 1-year contract?',
  choices: [
    { value: 'yes', label: 'Yes', description: 'Leaving early can cost an exit fee.' },
    { value: 'no', label: 'No', description: 'I want to stay free to leave.' },
    { value: 'unsure', label: "I'm not sure", description: "I haven't decided yet." },
  ],
}
