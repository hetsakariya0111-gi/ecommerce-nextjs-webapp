export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-7 w-40 animate-pulse rounded bg-neutral-200" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-lg bg-neutral-200" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-lg bg-neutral-200" />
    </div>
  );
}
