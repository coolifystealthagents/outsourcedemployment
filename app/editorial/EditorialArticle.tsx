import { Fragment, type ReactNode } from 'react';
import { Footer, Header, JsonLd } from '../components';
import { EditorialProse } from './EditorialProse';
import { EditorialToc, type TocEntry } from './EditorialToc';
import { buildEditorialSections, editorialHeroFallback, estimateReadMinutes, sanitizeVisibleProse, type EditorialKind } from './editorial-utils';
import styles from './editorial.module.css';

export type EditorialSource = { name: string; url: string; note?: string };
export type EditorialRelated = { slug: string; title: string; excerpt?: string };
export type EditorialService = { href: string; label: string };

export type EditorialArticleProps = {
  kind: EditorialKind;
  slug: string;
  title: string;
  excerpt: string;
  body?: readonly string[];
  image?: string;
  publishedDate?: string;
  modifiedDate?: string;
  minutes?: number;
  sources?: readonly EditorialSource[];
  related: readonly EditorialRelated[];
  services: readonly EditorialService[];
  canonical: string;
  siteName: string;
  siteUrl: string;
  handoff?: ReactNode;
};

function dateLabel(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
}

function sourcePublisher(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'Source publisher'; }
}

function ArticleBanner({ eyebrow, heading, label, href }: { eyebrow: string; heading: string; label: string; href: string }) {
  return <aside className={styles.articleBanner} data-article-banner data-owner-banner aria-label={eyebrow}>
    <div className={`${styles.bannerPanel} article-banner-panel`}>
      <div className={styles.bannerCopy}>
        <p className={styles.bannerEyebrow}>{eyebrow}</p>
        <p className={styles.bannerHeading}>{heading}</p>
      </div>
      <a className={`${styles.bannerButton} article-banner-cta`} data-banner-cta href={href}>{label}</a>
    </div>
  </aside>;
}

export function EditorialArticle(props: EditorialArticleProps) {
  const {
    kind, slug, title, excerpt, body, image, publishedDate, modifiedDate, minutes,
    sources = [], related, services, canonical, siteName, siteUrl, handoff,
  } = props;
  const sections = buildEditorialSections(body, kind);
  const readingMinutes = estimateReadMinutes(body, minutes);
  const titleText = sanitizeVisibleProse(title);
  const excerptText = sanitizeVisibleProse(excerpt);
  const toc: TocEntry[] = sections.flatMap((section) => [
    { id: section.id, label: section.title, level: 2 as const },
    ...(section.subheading ? [{ id: section.subheading.id, label: section.subheading.title, level: 3 as const }] : []),
  ]);
  const hero = image || editorialHeroFallback(kind, slug);
  const typeLabel = kind === 'blog' ? 'Practical guide' : 'Research note';
  const serviceHref = services[0]?.href || '/services/employment-document-administration';
  const middleBannerIndex = Math.floor(sections.length / 2);
  const schema = {
    '@context': 'https://schema.org',
    '@type': kind === 'blog' ? 'BlogPosting' : 'ScholarlyArticle',
    headline: titleText,
    description: excerptText,
    url: canonical,
    image: hero,
    ...(publishedDate ? { datePublished: publishedDate } : {}),
    ...(modifiedDate || publishedDate ? { dateModified: modifiedDate || publishedDate } : {}),
    author: { '@type': 'Organization', name: siteName, url: siteUrl },
    publisher: { '@type': 'Organization', name: siteName, url: siteUrl },
    citation: sources.map((source) => source.url),
  };

  return <>
    <Header />
    <main className={styles.page} id="main-content">
      <JsonLd data={schema} />
      <article>
        <header className={`${styles.hero} owner-split-hero article-hero`}>
          <div className={styles.heroInner}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <a href="/">Home</a><span aria-hidden="true">/</span><a href={`/${kind}`}>{kind === 'blog' ? 'Blog' : 'Research'}</a>
            </nav>
            <p className={styles.kicker}>{typeLabel}</p>
            <h1>{titleText}</h1>
            <p className={styles.dek}>{excerptText}</p>
            {publishedDate && <p className={styles.publishLine}>Published <time dateTime={publishedDate}>{dateLabel(publishedDate)}</time></p>}
            <dl className={styles.byline} aria-label="Article details">
              <div><dt>Publisher</dt><dd>{siteName}</dd></div>
              <div><dt>Reading time</dt><dd>{readingMinutes} min read</dd></div>
            </dl>
          </div>
          <figure className={styles.heroMedia}>
            <img src={hero} alt={`${typeLabel} illustration for ${titleText}`} width="1200" height="630" />
          </figure>
        </header>

        <div className={styles.layout}>
          <div className={`${styles.content} article-body`} data-article-body>
            <EditorialToc entries={toc} mobile />
            <ArticleBanner
              eyebrow="Employment document administration"
              heading="Need help keeping staff files in order?"
              label="Employment document administration"
              href={serviceHref}
            />

            {sections.map((section, index) => <Fragment key={section.id}>
              {index === middleBannerIndex && <ArticleBanner
                eyebrow="A clear handoff"
                heading="Ready to hand off part of the paperwork?"
                label="Employment document administration"
                href={serviceHref}
              />}
              <section className={styles.articleSection}>
                <h2 id={section.id}>{section.title}</h2>
                {section.paragraphs.map((paragraph, paragraphIndex) => <Fragment key={`${section.id}-${paragraphIndex}`}>
                  {section.subheading?.at === paragraphIndex && <h3 id={section.subheading.id}>{section.subheading.title}</h3>}
                  <p><EditorialProse text={paragraph} /></p>
                </Fragment>)}
              </section>
            </Fragment>)}

            <ArticleBanner
              eyebrow="Next step"
              heading="Talk through your first task"
              label="Contact Us"
              href="/contact-us"
            />

            {sources.length > 0 && <section id="references" className={styles.sources} aria-labelledby="references-heading">
              <h2 id="references-heading">References</h2>
              <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Reference table, scroll horizontally on small screens">
                <table>
                  <caption>Sources used in this article</caption>
                  <thead><tr><th scope="col">Source</th><th scope="col">Publisher</th><th scope="col">Context</th></tr></thead>
                  <tbody>{sources.map((source) => <tr key={source.url}>
                    <th scope="row"><a href={source.url} target="_blank" rel="noreferrer">{sanitizeVisibleProse(source.name)}</a></th>
                    <td>{sourcePublisher(source.url)}</td>
                    <td>{sanitizeVisibleProse(source.note || 'Primary reference supplied with this article.')}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            </section>}

            {handoff && <aside className={styles.handoff}><h2>Continue with a practical service plan</h2>{handoff}</aside>}
          </div>

          <aside className={`${styles.sidebar} owner-article-rail owner-full-height-sidebar article-sidebar`} aria-label="Article resources">
            <div className={styles.tocCard}>
              <EditorialToc entries={toc} />
            </div>
            <section className={styles.sideCta} aria-labelledby="sidebar-consultation-title">
              <p className={styles.sideCtaEyebrow}>Plan a supported role</p>
              <h2 id="sidebar-consultation-title">Bring us your first task</h2>
              <p>Share the workflow, tools, schedule, and approval limits. We can map a small, clear handoff.</p>
              <a className={`${styles.sidebarCta} owner-sidebar-cta`} href="/contact-us">Contact Us</a>
            </section>
            <section className={styles.sideModule}>
              <h2>Article details</h2>
              <dl><div><dt>Format</dt><dd>{typeLabel}</dd></div><div><dt>Reading time</dt><dd>{readingMinutes} minutes</dd></div><div><dt>Library</dt><dd><a href={`/${kind}`}>{kind === 'blog' ? 'Blog guides' : 'Research notes'}</a></dd></div></dl>
            </section>
            <section className={styles.sideModule}>
              <h2>Related services</h2>
              <ul>{services.map((service) => <li key={service.href}><a href={service.href}>{sanitizeVisibleProse(service.label)}</a></li>)}</ul>
            </section>
            <section className={styles.sideModule}>
              <h2>Related reading</h2>
              <ul>{related.map((item) => <li key={item.slug}><a href={`/${kind}/${item.slug}`}>{sanitizeVisibleProse(item.title)}</a></li>)}</ul>
            </section>
          </aside>
        </div>
      </article>
    </main>
    <Footer />
  </>;
}
