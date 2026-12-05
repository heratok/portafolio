import * as React from 'react';
import {
  Mail,
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Copy,
  Check,
} from 'lucide-react';
import { Section } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeading } from '../layout/SectionHeading';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { useReveal } from '../../hooks/useReveal';
import { cn } from '../../lib/utils';

const CONTACT_EMAIL = 'hectorincon0502@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;

type Status =
  | { kind: 'idle' }
  | { kind: 'opened'; message: string; mailtoHref: string }
  | { kind: 'error'; message: string };

const contactItems = [
  {
    icon: Mail,
    label: 'Email',
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    copyable: true,
  },
  {
    icon: MapPin,
    label: 'Ubicación',
    value: 'Valledupar, Colombia',
    href: 'https://www.google.com/maps?q=Valledupar%2C+Colombia',
    copyable: false,
  },
  {
    icon: Phone,
    label: 'Teléfono',
    value: '+57 320 740 3002',
    href: 'tel:+573207403002',
    copyable: false,
  },
] as const;

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy copy fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const Contact: React.FC = () => {
  const ref = useReveal<HTMLDivElement>();
  const [form, setForm] = React.useState<FormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [status, setStatus] = React.useState<Status>({ kind: 'idle' });
  const [copiedTarget, setCopiedTarget] = React.useState<'card' | 'status' | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async (source: 'card' | 'status') => {
    const copied = await copyText(CONTACT_EMAIL);
    if (!copied) return;

    setCopiedTarget(source);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedTarget(null);
      copyTimerRef.current = null;
    }, 2400);
  };

  const update =
    (key: keyof FormValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, [key]: value }));

      if (key !== 'subject' && errors[key]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }

      if (status.kind === 'error') {
        setStatus({ kind: 'idle' });
      }
    };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedSubject = form.subject.trim();
    const trimmedMessage = form.message.trim();

    const nextErrors: FieldErrors = {};

    if (!trimmedName) {
      nextErrors.name = 'Por favor completa tu nombre.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Por favor completa tu correo electrónico.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'El correo no parece válido. Revísalo y vuelve a intentar.';
    }

    if (!trimmedMessage) {
      nextErrors.message = 'Cuéntame brevemente en qué te puedo ayudar.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus({
        kind: 'error',
        message: 'Por favor revisa los campos marcados antes de continuar.',
      });

      const firstInvalidField = (['name', 'email', 'message'] as const).find(
        (field) => Boolean(nextErrors[field])
      );
      if (firstInvalidField) {
        const el = e.currentTarget.elements.namedItem(firstInvalidField);
        if (el instanceof HTMLElement) el.focus();
      }
      return;
    }

    const emailSubject =
      trimmedSubject || `Contacto desde portafolio — ${trimmedName}`;
    const emailBody = [
      `Hola Héctor,`,
      '',
      trimmedMessage,
      '',
      '---',
      `Nombre: ${trimmedName}`,
      `Correo: ${trimmedEmail}`,
    ].join('\n');

    const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(emailBody)}`;

    const mailLink = document.createElement('a');
    mailLink.href = mailtoHref;
    mailLink.style.display = 'none';
    document.body.appendChild(mailLink);
    mailLink.click();
    document.body.removeChild(mailLink);

    setErrors({});
    setStatus({
      kind: 'opened',
      message: 'Se abrió tu cliente de correo con el mensaje listo para enviar.',
      mailtoHref,
    });
  };

  return (
    <Section id="contact" tone="default" aria-label="Contacto">
      <Container ref={ref}>
        <div data-reveal>
          <SectionHeading
            title="¿Tienes algo en mente?"
            description="Estoy disponible para proyectos freelance, oportunidades full-time y conversaciones sobre tecnología. Escríbeme y te respondo pronto."
            align="center"
          />
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-5 lg:gap-10">
          {/* Left column: contact info + availability */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
              {contactItems.map((item, i) => {
                const Icon = item.icon;
                const isExternal = item.href.startsWith('http');
                const isCopied = item.copyable && copiedTarget === 'card';

                return (
                  <li
                    key={item.label}
                    data-reveal
                    style={{ transitionDelay: `${100 + i * 70}ms` }}
                    className="flex items-center"
                  >
                    <a
                      href={item.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="group flex min-w-0 flex-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                          {item.label}
                        </span>
                        <span className="truncate text-sm font-medium text-foreground">
                          {item.value}
                        </span>
                      </span>
                      {!item.copyable && (
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-muted-foreground transition-all duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </a>

                    {item.copyable && (
                      <div className="pr-3">
                        <button
                          type="button"
                          onClick={() => handleCopyEmail('card')}
                          aria-label={
                            isCopied
                              ? 'Correo electrónico copiado'
                              : 'Copiar correo electrónico'
                          }
                          className={cn(
                            'inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium transition-colors',
                            'hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            isCopied ? 'text-success border-success/40' : 'text-muted-foreground hover:text-foreground'
                          )}
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="sr-only sm:not-sr-only">Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Live region for card copy confirmation */}
            <span className="sr-only" role="status" aria-live="polite">
              {copiedTarget === 'card' ? 'Correo copiado al portapapeles.' : ''}
            </span>

            {/* Availability card */}
            <div
              data-reveal
              className="relative overflow-hidden rounded-xl border border-border surface-highlight p-6 shadow-soft-md"
              style={{ transitionDelay: '320ms' }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 bg-glow-primary"
              />
              <div className="relative flex items-center gap-2 text-xs">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                </span>
                <span className="font-mono uppercase tracking-[0.16em] opacity-70">
                  Disponible
                </span>
              </div>
              <h3 className="relative mt-3 text-lg font-semibold tracking-tight">
                Trabajemos juntos.
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed opacity-75">
                Acepto proyectos cortos y medianos. Si tienes algo entre 2 y 12
                semanas, escríbeme.
              </p>
            </div>
          </div>

          {/* Right column: email composer form */}
          <form
            onSubmit={handleSubmit}
            data-reveal
            noValidate
            className="lg:col-span-3 flex flex-col gap-5 rounded-xl border border-border bg-card p-6 sm:p-8"
            style={{ transitionDelay: '180ms' }}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">
                  Nombre{' '}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={update('name')}
                  placeholder="Tu nombre"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  className={cn(
                    errors.name && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                {errors.name && (
                  <p id="contact-name-error" className="text-xs text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">
                  Email{' '}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  placeholder="tu@email.com"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  className={cn(
                    errors.email && 'border-destructive focus-visible:ring-destructive'
                  )}
                />
                {errors.email && (
                  <p id="contact-email-error" className="text-xs text-destructive">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="subject">Asunto</Label>
              <Input
                id="subject"
                name="subject"
                value={form.subject}
                onChange={update('subject')}
                placeholder="¿De qué se trata?"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="message">
                Mensaje{' '}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Textarea
                id="message"
                name="message"
                value={form.message}
                onChange={update('message')}
                placeholder="Cuéntame un poco sobre el proyecto, plazos y objetivos."
                rows={5}
                required
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                className={cn(
                  errors.message && 'border-destructive focus-visible:ring-destructive'
                )}
              />
              {errors.message && (
                <p id="contact-message-error" className="text-xs text-destructive">
                  {errors.message}
                </p>
              )}
            </div>

            {/* Status feedback */}
            {status.kind === 'error' && (
              <div
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{status.message}</span>
              </div>
            )}

            {status.kind === 'opened' && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col gap-3 rounded-md border border-success/30 bg-success/10 px-4 py-3 text-sm text-foreground"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <span>{status.message}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-6">
                  <button
                    type="button"
                    onClick={() => handleCopyEmail('status')}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {copiedTarget === 'status' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copiar {CONTACT_EMAIL}</span>
                      </>
                    )}
                  </button>
                  <a
                    href={status.mailtoHref}
                    className="inline-flex h-8 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Abrir cliente de correo de nuevo
                  </a>
                </div>
              </div>
            )}

            <div className="mt-1 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Abre tu cliente de correo con el borrador listo. Respondo en menos de{' '}
                <span className="font-medium text-foreground">24h</span>.
              </p>
              <Button type="submit" size="lg">
                Enviar por correo
                <Send className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </div>
      </Container>
    </Section>
  );
};

export default Contact;
