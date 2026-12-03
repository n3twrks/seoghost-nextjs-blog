// src/templates/saas/(seoghost)/blog/page/[n]/page.tsx — pages 2 and up of the blog index: /blog/page/2.
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { appearanceOf } from '../../../_lib/appearance';
import { getArticles } from '../../../_lib/blog';
import { blogIndexMetadata, renderBlogIndex } from '../../../_lib/blog-index';
import { blogIndexTotalPages, blogIndexWindow, parsePageNumber } from '../../../_lib/format';
import { blogPath, getLocale, installPath, type RouteParams } from '../../../_lib/locale';
import { getSite } from '../../../_lib/site';

type Props = { params: Promise<RouteParams & { n: string }> };

// A failing API at build time must not fail the build: pages are then generated on first request.
export async function generateStaticParams({ params }: { params: RouteParams }) {
  try {
    const { perPage } = blogIndexWindow(1, appearanceOf(await getSite()).articles_per_page);
    const { pagination } = await getArticles({ limit: 1, locale: getLocale(params) });
    const total = blogIndexTotalPages(pagination.total, perPage);
    return Array.from({ length: total - 1 }, (_, index) => ({ n: String(index + 2) }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const page = parsePageNumber(p.n);
  return page && page > 1 ? blogIndexMetadata(p, page) : {};
}

export default async function BlogPageNumber({ params }: Props) {
  const p = await params;
  const page = parsePageNumber(p.n);
  if (!page) notFound();
  // Page 1 has one address: the blog root.
  if (page === 1) permanentRedirect(blogPath(installPath(getLocale(p), await getSite())));
  return renderBlogIndex(p, page);
}
