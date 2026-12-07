import { Button, Card } from './ui'

/** Shown instead of the app while the first load runs, or when the backend cannot be reached. */
export default function ServerGate({ status, error, onRetry }) {
  return (
    <div className="grid min-h-screen place-items-center bg-paper p-6">
      <Card className="max-w-md p-6 text-center">
        {status === 'loading' ? (
          <div className="space-y-2 py-2">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-cocoa/15 border-t-rose" />
            <p className="text-sm font-medium text-cocoa/75">Loading Popubec…</p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl">Can’t reach the server</h1>
            <p className="mt-2 text-sm text-cocoa/75">{error}</p>
            <p className="mt-3 rounded-xl bg-paper px-3 py-2 text-xs text-cocoa/70">
              Start the backend (<code>mvn spring-boot:run</code> in <code>backend/</code>) and make
              sure MySQL is running.
            </p>
            <Button className="mt-4" onClick={onRetry}>
              Try again
            </Button>
          </>
        )}
      </Card>
    </div>
  )
}
