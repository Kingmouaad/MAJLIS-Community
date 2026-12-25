export function PostSkeleton() {
  return (
    <div className="flex gap-3.5 border-b-2 border-line p-5" aria-hidden>
      <div className="skeleton size-11 flex-none" />
      <div className="flex-1">
        <div className="skeleton h-3 w-2/5" />
        <div className="skeleton mt-3 h-2.5 w-11/12" />
        <div className="skeleton mt-2 h-2.5 w-3/4" />
      </div>
    </div>
  );
}
