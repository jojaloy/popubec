import PageHeader from '../components/PageHeader'
import { Card } from '../components/ui'
export default function About() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="About Popubec"
        subtitle="Popubec organizes pop-up events where tenants and small businesses rent tents to showcase and sell their products and services."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose">
            Small businesses
          </p>
          <h2 className="mt-1 text-xl">For tenants</h2>
          <p className="mt-2 text-sm leading-relaxed text-cocoa/75">
            Apply for a tent, track your application, and keep your business profile up to date.
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose">Event hosts</p>
          <h2 className="mt-1 text-xl">For organizers</h2>
          <p className="mt-2 text-sm leading-relaxed text-cocoa/75">
            Manage events, review applications, and keep tent availability accurate.
          </p>
        </Card>
      </div>
      <Card className="bg-paper/60 text-sm text-cocoa/75">
        <span className="font-semibold text-cocoa">Contact:</span> To Be Confirmed
      </Card>
    </div>
  )
}
