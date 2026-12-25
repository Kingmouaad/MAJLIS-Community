export function Empty({ title, art, children }: { title?: string; art?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="px-8 py-14 text-center text-sm text-muted">
      {art}
      {title && <h2 className="mb-2.5 text-xl text-ink">{title}</h2>}
      {children}
    </div>
  );
}
