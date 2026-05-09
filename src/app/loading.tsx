export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="h-14 w-14 animate-pulse rounded-full bg-orange-100" />
        <div>
          <p className="text-lg font-bold text-gray-900">Chargement en cours</p>
          <p className="text-sm text-gray-400">Preparation de l&apos;ecran...</p>
        </div>
      </div>
    </div>
  );
}
