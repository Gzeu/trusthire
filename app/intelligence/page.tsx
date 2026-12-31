import Link from 'next/link';

export default function IntelligencePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Threat Intelligence</h1>
          <p className="text-slate-600 mt-2">Aggregated scam reports, threat patterns, and indicator feeds.</p>
        </header>
        <section className="grid md:grid-cols-3 gap-4">
          <Link href="/scams" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Scam Database</h2>
            <p className="text-sm text-slate-600 mt-1">Browse documented recruitment and phishing campaigns.</p>
          </Link>
          <Link href="/api/patterns" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Pattern API</h2>
            <p className="text-sm text-slate-600 mt-1">Machine-readable indicators and detection signatures.</p>
          </Link>
          <Link href="/agent" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Autonomous Agent</h2>
            <p className="text-sm text-slate-600 mt-1">Continuous monitoring and analysis workflows.</p>
          </Link>
        </section>
      </div>
    </main>
  );
}
