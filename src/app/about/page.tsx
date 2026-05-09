import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16 text-gray-900">
      <div className="mx-auto max-w-2xl">
        <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-600">
          Miam-Yum
        </span>
        <h1 className="mt-6 text-4xl font-black">A propos</h1>
        <p className="mt-4 text-base leading-7 text-gray-500">
          Miam-Yum connecte les clients, les restaurants et la livraison dans une
          meme interface. Cette page remplace l&apos;ancienne route vide.
        </p>

        <div className="mt-10 grid gap-4 rounded-[2rem] border border-gray-100 bg-gray-50 p-6">
          <div>
            <h2 className="text-lg font-bold">Ce qui est deja actif</h2>
            <p className="mt-2 text-sm text-gray-500">
              Authentification, restaurants, menu, panier, checkout, commandes,
              profil, portefeuille, support.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-bold">Navigation</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href="/" className="rounded-2xl bg-orange-500 px-5 py-3 text-sm font-bold text-white">
                Accueil
              </Link>
              <Link href="/explore" className="rounded-2xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-700">
                Explorer
              </Link>
              <Link href="/support" className="rounded-2xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-700">
                Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
