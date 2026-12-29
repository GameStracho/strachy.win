type GameCardProps = {
  name: string;
  href: string;
  icon: string;
};

export default function GameCard({ name, href, icon }: GameCardProps) {
  return (
    <a
      href={href}
      className="group flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-brand-border-primary bg-brand-bg-secondary p-3 text-center shadow-lg transition-colors hover:border-brand-border-accent hover:shadow-[0_0_14px_var(--border-accent)]"
    >
      <img
        src={icon}
        alt={`${name} icon`}
        width="64"
        height="64"
        className="h-16 w-16 object-contain"
      />
      <span className="text-base font-semibold text-brand-text-primary transition-colors group-hover:text-brand-text-accent-hover group-hover:drop-shadow-[0_0_8px_var(--text-accent-hover)]">
        {name}
      </span>
    </a>
  );
}
