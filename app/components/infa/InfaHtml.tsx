import { useEffect, useMemo, useRef } from 'react';

/** Vite URLs for every INFA photo, keyed by file name ("cnc-mill.webp"). */
const imageUrls = import.meta.glob('../../assets/infa/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const byName: Record<string, string> = Object.fromEntries(
  Object.entries(imageUrls).map(([path, url]) => [path.split('/').pop() as string, url])
);

/** URL of an INFA photo by its base name, e.g. infaImage('cnc-mill'). */
export function infaImage(name: string): string {
  return byName[`${name}.webp`] ?? byName['cnc-mill.webp'];
}

/** Swap the generator's "@infa/<file>.webp" placeholders for real asset URLs. */
function withImages(html: string): string {
  return html.replace(/@infa\/([\w-]+)\.webp/g, (_m, name: string) => infaImage(name));
}

const WHATSAPP_NUMBER = '966595833167';

function revealOnScroll(root: HTMLElement): () => void {
  const items = root.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!items.length) return () => {};
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-in'));
    return () => {};
  }
  // Content is only hidden for the reveal once this runs, so it never stays blank without JS.
  root.classList.add('infa-anim');
  const timers: number[] = [];
  // Safety net: show everything anyway if the observer never fires (background tab, odd browsers).
  let fired = false;
  timers.push(window.setTimeout(() => !fired && items.forEach(el => el.classList.add('is-in')), 4000));
  const io = new IntersectionObserver(
    entries => {
      fired = true;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const target = entry.target as HTMLElement;
        const delay = Number(target.dataset.delay || 0);
        timers.push(window.setTimeout(() => target.classList.add('is-in'), delay));
        io.unobserve(target);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  items.forEach(el => io.observe(el));
  return () => {
    io.disconnect();
    timers.forEach(t => window.clearTimeout(t));
  };
}

function syncProcessImages(root: HTMLElement): () => void {
  const steps = [...root.querySelectorAll<HTMLElement>('.infa-step')];
  const photos = [...root.querySelectorAll<HTMLElement>('.infa-process__media .infa-photo')];
  const counter = root.querySelector('.infa-process__count');
  if (!steps.length || !photos.length || !('IntersectionObserver' in window)) return () => {};
  const activate = (index: number) => {
    steps.forEach((s, i) => s.classList.toggle('is-active', i === index));
    photos.forEach((p, i) => p.classList.toggle('is-active', i === index));
    if (counter) counter.textContent = `${index + 1} / ${steps.length}`;
  };
  const io = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) activate(steps.indexOf(entry.target as HTMLElement));
      });
    },
    { rootMargin: '-45% 0px -45% 0px' }
  );
  steps.forEach(s => io.observe(s));
  activate(0);
  return () => io.disconnect();
}

function bookingForm(root: HTMLElement): () => void {
  const form = root.querySelector<HTMLFormElement>('#infa-booking');
  if (!form) return () => {};
  const err = form.querySelector<HTMLElement>('.infa-form__err');
  const checked = (name: string) =>
    [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map(i => i.value);
  const val = (name: string) => {
    const el = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    return (el?.value || '').trim();
  };

  const onSubmit = (event: Event) => {
    event.preventDefault();
    const name = val('name');
    const phone = val('phone').replace(/[^\d+]/g, '');
    const email = val('email');
    const days = checked('days');
    const times = checked('times');

    const problems: string[] = [];
    if (!name) problems.push('الاسم');
    if (phone.replace(/\D/g, '').length < 9) problems.push('رقم الجوال');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push('البريد الإلكتروني');
    if (!days.length) problems.push('اليوم المناسب');
    if (!times.length) problems.push('الوقت المناسب');
    if (problems.length) {
      if (err) {
        err.textContent = `فضلاً أكمل: ${problems.join('، ')}`;
        err.classList.add('show');
      }
      return;
    }
    err?.classList.remove('show');

    const lines = [
      'السلام عليكم، أبغى أحجز موعد مع مصنع الابتكار 👋',
      '',
      `👤 الاسم: ${name}`,
      `📱 الجوال: ${phone}`,
      `✉️ الإيميل: ${email}`,
      `🧭 وضع المشروع: ${val('stage')}`,
      `🗂️ مجال المشروع: ${val('field')}`,
      `📅 الأيام المناسبة: ${days.join('، ')}`,
      `🕒 الوقت المناسب: ${times.join('، ')}`,
      `💬 طريقة الاجتماع: ${val('mode')}`,
    ];
    const details = val('details');
    if (details) lines.push('', `📝 التفاصيل: ${details}`);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  };

  form.addEventListener('submit', onSubmit);
  return () => form.removeEventListener('submit', onSubmit);
}

interface InfaHtmlProps {
  /** Generated markup from ./markup.ts */
  html: string;
  className?: string;
}

/**
 * Renders a block of the INFA design (static, generated markup) and wires its
 * behaviour: scroll reveal, the process image sync and the WhatsApp booking form.
 */
export function InfaHtml({ html, className }: InfaHtmlProps) {
  const ref = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: withImages(html) }), [html]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const cleanups = [revealOnScroll(root), syncProcessImages(root), bookingForm(root)];
    return () => cleanups.forEach(fn => fn());
  }, [markup]);

  return <div ref={ref} className={className} dangerouslySetInnerHTML={markup} />;
}
