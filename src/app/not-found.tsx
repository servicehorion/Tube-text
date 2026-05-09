import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-gray-100 bg-gray-50 p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400">404</p>
        <h1 className="mt-3 text-2xl font-black text-gray-900">Page introuvable</h1>
        <p className="mt-3 text-sm text-gray-500">
          La route demandee n&apos;existe pas ou n&apos;est plus disponible.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="rounded-2xl bg-orange-500 px-5 py-3 text-sm font-bold text-white">
            Accueil
          </Link>
          <Link href="/explore" className="rounded-2xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-700">
            Explorer
          </Link>
        </div>
      </div>
    </div>
  );
}
