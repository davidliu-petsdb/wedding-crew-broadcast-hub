export function AppHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="safe-top px-5 pb-3">
      <p className="text-[11px] tracking-[0.28em] text-gold">WEDDING CREW</p>
      <h1 className="font-heading mt-1 text-[2rem] leading-none text-charcoal">{title}</h1>
      {subtitle ? <p className="mt-2 text-sm text-taupe">{subtitle}</p> : null}
    </header>
  );
}
