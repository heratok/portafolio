import * as React from 'react';
import { Menu } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetTitle,
  SheetDescription,
} from '../ui/sheet';
import { ThemeToggle } from '../ui/theme-toggle';
import { Container } from './Container';
import { navItems } from '../../data/navigation';
import { useScrolled } from '../../hooks/useScrolled';
import { cn } from '../../lib/utils';

interface HeaderProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const sectionIds = navItems.map((item) => item.href.replace('#', ''));

function Brand() {
  return (
    <a
      href="#home"
      className="group -ml-2 inline-flex items-center gap-2.5 rounded-md p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      aria-label="Héctor Rincón — Inicio"
    >
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-sm leading-none shadow-soft-sm transition-transform duration-300 ease-out-expo group-hover:scale-105">
        HR
        <span className="absolute inset-0 rounded-md ring-1 ring-inset ring-white/15" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline-flex flex-col leading-tight">
        <span className="text-sm font-semibold tracking-tight text-foreground">
          Héctor Rincón
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Full Stack
        </span>
      </span>
    </a>
  );
}

function NavLink({
  href,
  label,
  active,
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative inline-flex items-center rounded-md px-3 py-3 text-sm font-medium',
        'transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        '-mx-1',
        active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-2 -bottom-0.5 h-px origin-left bg-foreground transition-transform duration-300 ease-out-expo',
          active ? 'scale-x-100' : 'scale-x-0'
        )}
      />
    </a>
  );
}

function useActiveSection() {
  const [active, setActive] = React.useState<string>(sectionIds[0] ?? 'home');

  React.useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    let rafId = 0;

    const computeActive = () => {
      rafId = 0;

      // Highlight the last section when scrolled to the bottom of the page
      const reachedBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (reachedBottom) {
        const lastId = elements[elements.length - 1].id;
        setActive((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      // Activation line positioned below the fixed 64px header
      const activationLine = Math.min(180, window.innerHeight * 0.28);
      let current = elements[0].id;

      for (const el of elements) {
        if (el.getBoundingClientRect().top <= activationLine) {
          current = el.id;
        } else {
          break;
        }
      }

      setActive((prev) => (prev === current ? prev : current));
    };

    const scheduleCompute = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener('scroll', scheduleCompute, { passive: true });
    window.addEventListener('resize', scheduleCompute, { passive: true });
    window.addEventListener('hashchange', scheduleCompute);

    return () => {
      window.removeEventListener('scroll', scheduleCompute);
      window.removeEventListener('resize', scheduleCompute);
      window.removeEventListener('hashchange', scheduleCompute);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return active;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme }) => {
  const scrolled = useScrolled(8);
  const activeId = useActiveSection();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-out-expo',
        scrolled
          ? 'border-b border-border/80 bg-background/80 backdrop-blur-md shadow-soft-sm'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Brand />

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                active={activeId === item.href.replace('#', '')}
              />
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle theme={theme} onToggle={toggleTheme} className="hidden sm:inline-flex" />

            <Button
              asChild
              variant="primary"
              size="md"
              className="hidden !h-11 md:inline-flex"
            >
              <a href="#contact">Hablemos</a>
            </Button>

            {/* Mobile controls */}
            <ThemeToggle
              theme={theme}
              onToggle={toggleTheme}
              className="sm:hidden"
            />

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground/80 hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Abrir menú"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent>
                <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
                <SheetDescription className="sr-only">
                  Enlaces principales del portafolio de Héctor Rincón
                </SheetDescription>
                <div className="flex h-full flex-col">
                  <div className="border-b border-border px-6 py-5">
                    <Brand />
                  </div>
                  <nav
                    aria-label="Navegación móvil"
                    className="flex-1 overflow-y-auto px-6 py-8"
                  >
                    <ul className="flex flex-col gap-1">
                      {navItems.map((item, i) => {
                        const isActive = activeId === item.href.replace('#', '');
                        return (
                          <li key={item.href}>
                            <SheetClose asChild>
                              <a
                                href={item.href}
                                aria-current={isActive ? 'page' : undefined}
                                className={cn(
                                  'flex items-center justify-between rounded-md px-3 py-3 text-base font-medium',
                                  'transition-colors duration-200',
                                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                  isActive
                                    ? 'bg-secondary text-foreground'
                                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                                )}
                              >
                                <span>{item.label}</span>
                                <span
                                  aria-hidden="true"
                                  className="font-mono text-[11px] text-muted-foreground"
                                >
                                  {String(i + 1).padStart(2, '0')}
                                </span>
                              </a>
                            </SheetClose>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                  <div className="border-t border-border px-6 py-5">
                    <Button asChild variant="primary" className="w-full">
                      <a href="#contact" onClick={() => setMobileOpen(false)}>
                        Hablemos
                      </a>
                    </Button>
                    <p className="mt-3 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      Disponible para nuevos proyectos
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </Container>
    </header>
  );
};

export default Header;
