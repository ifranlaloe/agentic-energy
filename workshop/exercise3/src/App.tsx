import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SiteHeader } from './components/layout/SiteHeader'
import { SiteFooter } from './components/layout/SiteFooter'
import { RequireLogin } from './components/auth/RequireLogin'
import { SessionProvider } from './lib/session'
import { Home } from './pages/Home'
import { Offers } from './pages/Offers'
import { Contract } from './pages/Contract'
import { Contact } from './pages/Contact'
import { Login } from './pages/Login'

export function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <div className="min-h-screen flex flex-col bg-slate-50">
          <SiteHeader />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/offers" element={<Offers />} />
              <Route
                path="/contract"
                element={
                  <RequireLogin>
                    <Contract />
                  </RequireLogin>
                }
              />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <SiteFooter />
        </div>
      </SessionProvider>
    </BrowserRouter>
  )
}
