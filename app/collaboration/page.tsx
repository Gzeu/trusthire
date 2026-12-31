import Link from 'next/link';

export default function CollaborationPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Collaboration</h1>
          <p className="text-slate-600 mt-2">Share findings, review assessments, and coordinate investigations.</p>
        </header>
        <section className="grid md:grid-cols-2 gap-4">
          <Link href="/api/collaboration/reviews" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Peer Reviews</h2>
            <p className="text-sm text-slate-600 mt-1">Submit and inspect review records.</p>
          </Link>
          <Link href="/api/collaboration/comments" className="bg-white border rounded-xl p-5 hover:border-blue-500">
            <h2 className="font-semibold">Comments</h2>
            <p className="text-sm text-slate-600 mt-1">Discuss findings with your team.</p>
          </Link>
        </section>
      </div>
    </main>
  );
}
