// src/templates/saas/(seoghost)/blog/page.tsx — the blog index: /blog, /fr/blog. Next pages: page/[n].
import type { Metadata } from 'next';

import { blogIndexMetadata, renderBlogIndex } from '../_lib/blog-index';
import type { RouteParams } from '../_lib/locale';

type Props = { params: Promise<RouteParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return blogIndexMetadata(await params, 1);
}

export default async function BlogPage({ params }: Props) {
  return renderBlogIndex(await params, 1);
}
