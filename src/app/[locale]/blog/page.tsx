import { SectionHeader } from '@/components/shared/section-header';
import { getTranslations } from 'next-intl/server';
import { getAllBlogPosts } from '@/features/notion/services/blog';
import { BlogList } from '@/features/blog/blog-list';

export default async function BlogPage() {
  const [t, posts] = await Promise.all([getTranslations('blog'), getAllBlogPosts()]);

  return (
    <>
      <SectionHeader title={t('title')} description={t('description')}></SectionHeader>
      <BlogList posts={posts} />
    </>
  );
}
