import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16 text-gray-900">
      <div className="mx-auto max-w-2xl">
        <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gray-600">
          Partenaires
        </span>
        <h1 className="mt-6 text-4xl font-black">Dashboard restaurant</h1>
        <p className="mt-4 text-base leading-7 text-gray-500">
          Cette route n&apos;est plus vide. Le back-office partenaire n&apos;est pas encore
          branche sur la base, mais la page expose maintenant un etat explicite.
        </p>

        <div className="mt-10 rounded-[2rem] border border-gray-100 bg-gray-50 p-6">
          <h2 className="text-lg font-bold">Etat actuel</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-500">
            <li>Flux client actif sur le site principal.</li>
            <li>Dashboard partenaire a implementer cote donnees et roles.</li>
            <li>Route maintenue pour eviter une page blanche en production.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/" className="rounded-2xl bg-orange-500 px-5 py-3 text-sm font-bold text-white">
              Retour accueil
            </Link>
            <Link href="/orders" className="rounded-2xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-700">
              Voir commandes
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
