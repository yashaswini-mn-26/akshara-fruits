export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-5" aria-busy="true">
      <div className="h-64 animate-pulse rounded-[2rem] bg-leaf/15" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-60 animate-pulse rounded-3xl bg-black/5" />
        ))}
      </div>
    </div>
  );
}
