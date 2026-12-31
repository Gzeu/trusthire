import Link from 'next/link';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md w-full bg-white rounded-xl border p-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h1>
        <p className="text-slate-600 mb-6">
          Authentication is required to open this area. Sign in with an authorized account or administrator secret.
        </p>
        <Link href="/" className="inline-block px-5 py-2 bg-blue-600 text-white rounded-lg">
          Return Home
        </Link>
      </div>
    </main>
  );
}
