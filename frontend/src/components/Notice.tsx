export function Notice({ kind = 'error', children }: { kind?: 'error' | 'success'; children: React.ReactNode }) {
  const style = kind === 'error' ? 'border-danger/30 bg-danger/5 text-danger' : 'border-ok/30 bg-ok/5 text-ok';
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-md border px-4 py-3 text-sm font-medium ${style}`}>
      {children}
    </p>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-outline px-6 py-16 text-center">
      <p className="headline text-3xl">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-4 sm:grid-cols-[13rem_1fr] lg:grid-cols-[10rem_1fr] xl:grid-cols-[13rem_1fr]" aria-hidden>
      <div className="aspect-[4/5] animate-pulse rounded-md bg-surface-2" />
      <div className="grid content-start gap-3 pt-1">
        <div className="h-8 w-3/4 animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
      </div>
    </div>
  );
}
