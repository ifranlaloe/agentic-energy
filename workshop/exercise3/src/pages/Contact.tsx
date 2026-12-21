import { Mail, Phone, MapPin, Clock } from 'lucide-react'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardHeader, CardBody } from '../components/ui/Card'
import { ContactForm } from '../components/contact/ContactForm'

export function Contact() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <Container className="py-8">
        <PageHeader
          title="Contact"
          description="We're here to help with any questions about your energy plan."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Contact info ────────────────────────────────── */}
          <div className="space-y-4">
            <Card>
              <CardBody>
                <h2 className="font-semibold text-slate-900">Contact details</h2>
                <ul className="mt-4 space-y-3">
                  {[
                    { icon: Phone, text: '0800 – 1234 567' },
                    { icon: Mail, text: 'service@northwindenergy.nl' },
                    { icon: MapPin, text: 'Energieplein 1, 1234 AB Amsterdam' },
                    { icon: Clock, text: 'Mon – Fri, 08:00 – 18:00' },
                  ].map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-start gap-3 text-sm text-slate-700">
                      <Icon className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" />
                      {text}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h2 className="font-semibold text-slate-900">Emergency line</h2>
                <p className="mt-2 text-sm text-slate-600">
                  For power outages or gas smell, call your grid operator immediately.
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">0800 – 9009</p>
                <p className="text-xs text-slate-500">Available 24/7</p>
              </CardBody>
            </Card>
          </div>

          {/* ── Contact form ──────────────────────────────────── */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <h2 className="text-lg font-semibold text-slate-900">Send us a message</h2>
            </CardHeader>
            <CardBody>
              <ContactForm />
            </CardBody>
          </Card>
        </div>
      </Container>
    </div>
  )
}
