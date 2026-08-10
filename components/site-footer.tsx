export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background" id="venue">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl leading-none tracking-[0.14em]">AURELIA</span>
            <span className="size-1.5 translate-y-[-3px] rounded-full bg-primary shadow-[0_0_12px_var(--primary)]" />
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            A five-hall independent picture house behind Kings Cross. Carbon-arc heritage
            projection, a 26-metre IMAX screen and a bar that stays open through the credits.
          </p>
        </div>

        <div>
          <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
            The Venue
          </h2>
          <address className="mt-4 space-y-1 text-sm leading-relaxed text-foreground/85 not-italic">
            <p>14 Caledonia Yard</p>
            <p>London N1 9GS</p>
            <p className="text-muted-foreground">Doors 09:30 — last screening 22:30</p>
          </address>
        </div>

        <div>
          <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
            Good to know
          </h2>
          <ul className="mt-4 space-y-1.5 text-sm text-foreground/85">
            <li>Step-free access to all halls</li>
            <li>Captioned & relaxed screenings weekly</li>
            <li>Free exchanges up to 2h before curtain</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-6 text-[11px] tracking-[0.12em] text-muted-foreground uppercase sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} Aurelia Cinemas — fictional venue</p>
          <p>Projected in 70mm where possible</p>
        </div>
      </div>
    </footer>
  )
}
