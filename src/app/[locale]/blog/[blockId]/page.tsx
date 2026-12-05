import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { BackButton } from '@/components/shared/back-button';
import { GoToTop } from '@/components/shared/back-to-top-button';
import { getAllBlogPosts, getBlogPostById } from '@/features/notion/services/blog';
import { getNotionPage } from '@/features/notion/services/page';
import { getReadingMinutes } from '@/features/blog/reading-time';
import { BlogPostHeader } from '@/features/blog/blog-post-header';
import { EnglishOnlyNotice } from '@/features/notion/components/english-only-notice';
import { ContactCta } from '@/features/contact/contact-cta';

const NotionPageRenderer = dynamic(() =>
  import('@/features/notion/components/notion-page-renderer').then((m) => m.NotionPageRenderer),
);

export async function generateStaticParams() {
  const posts = await getAllBlogPosts();

  return posts.map((post) => ({ blockId: post.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; blockId: string }>;
}): Promise<Metadata> {
  const { locale, blockId } = await params;
  const post = await getBlogPostById(blockId);

  if (!post) return {};

  const title = `${post.title} | Duong Phan`;
  const description = post.title;

  return {
    title,
    description,
    openGraph: { title, description, type: 'article', locale },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ blockId: string }> }) {
  const { blockId } = await params;

  const [recordMap, post] = await Promise.all([getNotionPage(blockId), getBlogPostById(blockId)]);

  if (!recordMap) notFound();

  const readingMinutes = getReadingMinutes(recordMap);

  return (
    <>
      <div className="w-full">
        <BackButton />
      </div>

      {post && <BlogPostHeader post={post} readingMinutes={readingMinutes} />}

      <EnglishOnlyNotice />

      <NotionPageRenderer recordMap={recordMap} />

      <ContactCta withLeadIn />

      <GoToTop />
    </>
  );
}
