export function Empty({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="px-8 py-14 text-center text-sm text-muted">
      {title && <h2 className="mb-2.5 text-xl text-ink">{title}</h2>}
      {children}
    </div>
  );
}
