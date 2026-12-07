import Link from 'next/link';
import MainLayout from '@/components/layout/MainLayout';
import { GUIDES } from '@/lib/guides';
import { pageMetadata, JsonLd, absoluteUrl, SITE_NAME } from '@/lib/seo';
import styles from './guides.module.css';

export const metadata = pageMetadata({
  title: 'Baby & Kids Buying Guides for Parents in India',
  description: `Simple buying guides from ${SITE_NAME}: newborn essentials checklist, stroller buying guide, diaper size chart, toys by age and kids electric cars.`,
  path: '/guides',
});

export default function GuidesPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Buying Guides', item: absoluteUrl('/guides') },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Baby & Kids Buying Guides',
      url: absoluteUrl('/guides'),
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: GUIDES.map((g, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: absoluteUrl(`/guides/${g.slug}`),
          name: g.title,
        })),
      },
    },
  ];

  return (
    <MainLayout>
      <JsonLd data={jsonLd} />
      <div className={styles.page}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">›</span> <span>Buying Guides</span>
        </nav>
        <h1 className={styles.title}>Baby &amp; Kids Buying Guides</h1>
        <p className={styles.lead}>
          Practical, easy-to-read guides to help you choose the right products for your baby and
          child, from the first newborn shopping list to their first electric car.
        </p>
        <ul className={styles.cards}>
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className={styles.card}>
                <h2>{g.title}</h2>
                <p>{g.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </MainLayout>
  );
}
