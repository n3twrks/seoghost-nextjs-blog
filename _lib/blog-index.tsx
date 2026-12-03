// src/templates/saas/(seoghost)/_lib/blog-index.tsx
//
// The blog index, shared by blog/page.tsx (page 1) and blog/page/[n]/page.tsx.
// Nothing here reads searchParams: both routes stay statically rendered.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import { getMessages } from '../_i18n';
import BlogIndexView from '../_views/BlogIndexView';
import { appearanceOf } from './appearance';
import { getArticles } from './blog';
import { blogIndexTotalPages, blogIndexWindow, blogPagePath } from './format';
import { blogIndexJsonLd } from './json-ld';
import { blogPath, getLocale, homePath, installPath, matchesLocale, type RouteParams } from './locale';
import { getSite } from './site';

async function loadBlogIndex(locale: string | undefined, currentPage: number) {
  try {
    const site = await getSite();
    const { limit, offset, perPage } = blogIndexWindow(currentPage, appearanceOf(site).articles_per_page);
    const { articles, pagination } = await getArticles({ page: currentPage, limit, offset, locale });
    return { site, articles, pagination: { ...pagination, total_pages: blogIndexTotalPages(pagination.total, perPage) } };
  } catch (error) {
    // A failing API at build time must not fail the build: the page is then rendered on request.
    if (process.env.NEXT_PHASE === 'phase-production-build') await connection();
    throw error;
  }
}

export async function blogIndexMetadata(params: RouteParams, currentPage: number): Promise<Metadata> {
  const locale = getLocale(params);
  const { site, articles } = await loadBlogIndex(locale, currentPage);
  const t = getMessages(locale ?? site?.language);
  const title = currentPage === 1 ? t.metaTitle : t.metaTitlePage.replace('{page}', String(currentPage));
  const description = t.description;
  const url = blogPagePath(blogPath(installPath(locale, site)), currentPage);
  // Declaring openGraph here replaces the one of your layout, image included: only done when there is a cover to give.
  const image = articles.find((article) => article.cover_image_url)?.cover_image_url;

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(image
      ? {
          openGraph: { type: 'website', title, description, url, siteName: site?.name, images: [{ url: image }] },
          twitter: { card: 'summary_large_image', title, description, images: [image] },
        }
      : {}),
  };
}

export async function renderBlogIndex(params: RouteParams, currentPage: number) {
  const locale = getLocale(params);
  const { site, articles, pagination } = await loadBlogIndex(locale, currentPage);

  // A page past the last one does not exist.
  if (currentPage > 1 && (articles.length === 0 || currentPage > pagination.total_pages)) notFound();
  // No article in this locale: the empty state under the site language, a 404 under any other.
  if (articles.length === 0 && locale && site && !matchesLocale(site.language, locale)) notFound();

  const t = getMessages(locale ?? site?.language);
  const basePath = blogPath(installPath(locale, site));

  return (
    <BlogIndexView
      articles={articles}
      pagination={pagination}
      site={site}
      currentPage={currentPage}
      basePath={basePath}
      t={t}
      jsonLd={blogIndexJsonLd({
        home: homePath(locale),
        blog: basePath,
        page: blogPagePath(basePath, currentPage),
        labels: { home: t.home, blog: t.badge },
        description: t.description,
        language: locale ?? site?.language,
      })}
    />
  );
}
