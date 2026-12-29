export function ComingSoon({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wider text-accent">Coming soon</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary">{title}</h1>
      <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p>
    </section>
  );
}
