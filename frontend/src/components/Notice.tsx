export function Notice({ kind = 'error', children }: { kind?: 'error' | 'success'; children: React.ReactNode }) {
  const style = kind === 'error' ? 'border-accent/40 bg-[#fbe5de] text-accent-dark' : 'border-ok/30 bg-[#e2f0e6] text-ok';
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm font-medium ${style}`}>
      {children}
    </p>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
      <p className="text-lg font-bold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function CardSkeleton() {
  return <div className="h-48 animate-pulse rounded-2xl border border-line bg-card/70" />;
}
