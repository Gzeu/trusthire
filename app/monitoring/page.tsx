import Link from 'next/link';

export default function MonitoringPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">System Monitoring</h1>
          <p className="text-slate-600 mt-2">Live health, performance metrics, and service status.</p>
        </header>
        <section className="grid md:grid-cols-2 gap-4">
          <Link href="/api/health" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Health Endpoint</h2>
            <p className="text-sm text-slate-600 mt-1">Current API, cache, and dependency status.</p>
          </Link>
          <Link href="/api/health/detailed" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Detailed Diagnostics</h2>
            <p className="text-sm text-slate-600 mt-1">Memory, uptime, and data API probes.</p>
          </Link>
          <Link href="/api/metrics" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Metrics</h2>
            <p className="text-sm text-slate-600 mt-1">Counters and operational telemetry.</p>
          </Link>
          <Link href="/api/metrics?format=prometheus" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Prometheus Export</h2>
            <p className="text-sm text-slate-600 mt-1">Scrape-ready metrics for dashboards.</p>
          </Link>
        </section>
      </div>
    </main>
  );
}
