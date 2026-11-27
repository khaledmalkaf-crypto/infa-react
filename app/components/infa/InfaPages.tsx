import { useMemo } from 'react';
import { InfaHtml } from './InfaHtml';
import { bookingHtml, faqHtml, homeHtml, pathsHtml } from './markup';

/** Info page id of "ابدأ مشروعك": renders the path chooser, FAQ and booking form. */
export const START_PAGE_ID = 1332414150;

/** Hero photo for a service page, by page id first and then by keywords in its URL. */
const PAGE_IMAGES: Record<number, string> = {
  2100812474: 'team-bench',
  378037639: 'robot-blue',
  202949250: 'iot-city',
  558984591: 'print-yellow',
  518113930: 'team-sketch',
  1717384854: 'team-lab',
  949205658: 'print-close',
  992998: 'solder-engineer',
};

const URL_IMAGES: Array<[RegExp, string]> = [
  [/mobile|app/, 'code-laptop'],
  [/software/, 'code-screen'],
  [/ai-/, 'ai-wave'],
  [/iot/, 'iot-breadboard'],
  [/research|concept/, 'iot-bench'],
  [/investor/, 'team-bench'],
  [/pcb|electronic/, 'pcb-green'],
];

function heroImage(id: number | undefined, url: string | undefined): string {
  if (id != null && PAGE_IMAGES[id]) return PAGE_IMAGES[id];
  const u = decodeURIComponent(url ?? '').toLowerCase();
  return URL_IMAGES.find(([re]) => re.test(u))?.[1] ?? 'cnc-mill';
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

export function InfaHome() {
  return <InfaHtml className="infa" html={homeHtml} />;
}

interface InfaPageProps {
  id?: number;
  title: string;
  url?: string;
  content: string;
}

/** The "ابدأ مشروعك" page: intro, path chooser, FAQ and booking form. */
export function InfaStartPage({ title }: Pick<InfaPageProps, 'title'>) {
  const html = useMemo(
    () => `<section class="infa-article-hero"><div class="infa-wrap">
  <span class="infa-eyebrow" data-reveal>ابدأ مشروعك</span>
  <h1 class="infa-title" data-reveal data-delay="100">${escapeHtml(title)}</h1>
  <p class="infa-lead" data-reveal data-delay="200">اختر وين وصلت بمشروعك، ونوريك طريقك وتكلفته بالضبط. وإذا احترت، احجز موعد ونرتب لك كل شي.</p>
</div></section>${pathsHtml}${faqHtml}${bookingHtml}`,
    [title]
  );
  return <InfaHtml className="infa" html={html} />;
}

/** Service pages and articles: photo hero, the merchant's content, then the booking form. */
export function InfaArticlePage({ id, title, url, content }: InfaPageProps) {
  const html = useMemo(
    () => `<section class="infa-article-hero"><div class="infa-wrap">
  <span class="infa-eyebrow" data-reveal>مصنع الابتكار</span>
  <h1 class="infa-title" data-reveal data-delay="100" style="max-width:860px">${escapeHtml(title)}</h1>
  <div class="infa-photo" data-reveal="zoom" data-delay="150"><img src="@infa/${heroImage(id, url)}.webp" alt="${escapeHtml(title)}"></div>
</div></section>
<section class="infa-sec" style="padding-top:0"><div class="infa-wrap">
  <article class="infa-article" data-reveal>${content}</article>
</div></section>${bookingHtml}`,
    [id, title, url, content]
  );
  return <InfaHtml className="infa" html={html} />;
}
