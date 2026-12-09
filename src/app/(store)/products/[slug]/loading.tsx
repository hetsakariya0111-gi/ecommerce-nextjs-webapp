export default function ProductDetailLoading() {
  return (
    <div className="space-y-10">
      <div className="h-4 w-24 animate-pulse rounded bg-neutral-200" />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-lg bg-neutral-200" />
        <div className="space-y-4">
          <div className="h-4 w-20 animate-pulse rounded bg-neutral-200" />
          <div className="h-7 w-3/4 animate-pulse rounded bg-neutral-200" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-neutral-200" />
          <div className="h-8 w-28 animate-pulse rounded bg-neutral-200" />
          <div className="h-24 animate-pulse rounded bg-neutral-200" />
        </div>
      </div>
    </div>
  );
}
