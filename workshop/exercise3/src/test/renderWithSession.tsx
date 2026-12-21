import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { SessionProvider } from '../lib/session'
import type { Contract } from '../data/contract'

export const demoContract: Contract = {
  customerName: 'A. van der Berg',
  accountNumber: 'NW-2025-04891',
  address: 'Hoofdstraat 42, 1234 AB Amsterdam',
  plan: 'Zeker',
  planKey: 'zeker',
  startDate: '1 January 2025',
  endDate: '31 December 2025',
  estimatedMonthly: 129,
  meterNumber: 'EAN 871234567890123456',
}

export function renderWithSession(page: ReactNode, path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <SessionProvider>
        <Routes>
          <Route path="*" element={page} />
          <Route path="/contract" element={<h1>My contract</h1>} />
        </Routes>
      </SessionProvider>
    </MemoryRouter>
  )
}
