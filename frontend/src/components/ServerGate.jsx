import { Button, Card } from './ui'

/** Shown instead of the app while the first load runs, or when the backend cannot be reached. */
export default function ServerGate({ status, error, onRetry }) {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <Card className="max-w-md text-center">
        {status === 'loading' ? (
          <p className="text-sm">Loading Popubec…</p>
        ) : (
          <>
            <h1 className="text-2xl">Can’t reach the server</h1>
            <p className="mt-2 text-sm">{error}</p>
            <p className="mt-2 text-sm">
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
