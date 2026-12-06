import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/", label: "Library" },
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "Methodology" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 sm:h-14 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-0">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-medium tracking-tight">
          <span className="grid size-6 grid-cols-2 gap-0.5" aria-hidden>
            <span className="rounded-[3px] bg-foreground" />
            <span className="rounded-[3px] bg-foreground/30" />
            <span className="rounded-[3px] bg-foreground/55" />
            <span className="rounded-[3px] bg-primary" />
          </span>
          Clearpath
        </Link>
        <nav className="order-3 flex w-full items-center gap-0.5 text-sm sm:order-none sm:w-auto sm:flex-1" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:px-2.5"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto shrink-0 sm:ml-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
