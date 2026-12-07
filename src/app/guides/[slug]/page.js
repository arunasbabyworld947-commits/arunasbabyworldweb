import Link from 'next/link';
import { notFound } from 'next/navigation';
import MainLayout from '@/components/layout/MainLayout';
import { GUIDES, GUIDES_UPDATED, getGuide } from '@/lib/guides';
import { pageMetadata, JsonLd, absoluteUrl, SITE_NAME } from '@/lib/seo';
import styles from '../guides.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const meta = pageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
  });
  return { ...meta, openGraph: { ...meta.openGraph, type: 'article' } };
}

const anchor = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const updatedLabel = new Date(GUIDES_UPDATED).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'long', year: 'numeric',
});

export default async function GuidePage({ params }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const url = `/guides/${guide.slug}`;
  const others = GUIDES.filter((g) => g.slug !== guide.slug);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      url: absoluteUrl(url),
      mainEntityOfPage: absoluteUrl(url),
      datePublished: GUIDES_UPDATED,
      dateModified: GUIDES_UPDATED,
      inLanguage: 'en-IN',
      image: absoluteUrl('/og-image.jpg'),
      author: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
      publisher: { '@id': absoluteUrl('/#store'), '@type': 'Organization', name: SITE_NAME, logo: absoluteUrl('/logo.png') },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Buying Guides', item: absoluteUrl('/guides') },
        { '@type': 'ListItem', position: 3, name: guide.title, item: absoluteUrl(url) },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: guide.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <MainLayout>
      <JsonLd data={jsonLd} />
      <article className={styles.page}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">›</span>
          <Link href="/guides">Buying Guides</Link>
        </nav>

        <h1 className={styles.title}>{guide.title}</h1>
        <p className={styles.updated}>Updated {updatedLabel} · {SITE_NAME}</p>

        {guide.intro.map((p, i) => <p key={i} className={styles.lead}>{p}</p>)}

        <nav className={styles.toc} aria-label="In this guide">
          <p>In this guide</p>
          <ol>
            {guide.sections.map((s) => (
              <li key={s.heading}><a href={`#${anchor(s.heading)}`}>{s.heading}</a></li>
            ))}
            <li><a href="#faq">Frequently asked questions</a></li>
          </ol>
        </nav>

        {guide.sections.map((s) => (
          <section key={s.heading} id={anchor(s.heading)} className={styles.section}>
            <h2>{s.heading}</h2>
            {(s.paras || []).map((p, i) => <p key={i}>{p}</p>)}
            {s.bullets?.length > 0 && (
              <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            )}
            {s.links?.length > 0 && (
              <div className={styles.shopLinks}>
                {s.links.map((l) => <Link key={l.href} href={l.href}>{l.label} →</Link>)}
              </div>
            )}
          </section>
        ))}

        <section id="faq" className={`${styles.faq} ${styles.section}`}>
          <h2>Frequently asked questions</h2>
          {guide.faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <aside className={styles.more}>
          <h2>More buying guides</h2>
          <ul className={styles.cards}>
            {others.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className={styles.card}>
                  <h3>{g.title}</h3>
                  <p>{g.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </article>
    </MainLayout>
  );
}
