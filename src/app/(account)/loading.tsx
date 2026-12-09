export default function AccountLoading() {
  return (
    <div className="space-y-6">
      <div className="flex gap-3 border-b border-neutral-200 pb-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-8 w-24 animate-pulse rounded bg-neutral-200" />
        ))}
      </div>
      <div className="h-6 w-40 animate-pulse rounded bg-neutral-200" />
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-20 animate-pulse rounded-lg bg-neutral-200" />
        ))}
      </div>
    </div>
  );
}
