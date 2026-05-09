"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-red-100 bg-red-50 p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-red-500">Erreur</p>
        <h1 className="mt-3 text-2xl font-black text-gray-900">Un probleme est survenu</h1>
        <p className="mt-3 text-sm text-gray-500">
          L&apos;ecran n&apos;a pas pu etre charge correctement.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-2xl bg-red-500 px-5 py-3 text-sm font-bold text-white"
        >
          Reessayer
        </button>
      </div>
    </div>
  );
}
