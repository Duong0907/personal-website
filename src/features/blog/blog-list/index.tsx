'use client';

import { Link } from '@/i18n/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { Card } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';
import type { BlogPost } from '@/interfaces/blog';
import { TagList } from '../tag-list';

export function BlogList({ posts }: { posts: BlogPost[] }) {
  const t = useTranslations('blog');
  const format = useFormatter();

  if (!posts.length) {
    return (
      <Typography variant="body" weight="regular" className="text-center text-muted-foreground">
        {t('empty')}
      </Typography>
    );
  }

  return (
    <ul className="flex w-full flex-col gap-4 md:w-176">
      {posts.map((post) => (
        <li key={post.id}>
          <Card className="gap-4 p-6">
            <Typography variant="h2" weight="bold" className="leading-tight">
              <Link href={`/blog/${post.id}`} className="hover:underline">
                {post.title}
              </Link>
            </Typography>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              {post.date && (
                <time dateTime={post.date}>
                  {format.dateTime(new Date(post.date), {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    timeZone: 'UTC',
                  })}
                </time>
              )}
              <TagList tags={post.tags} />
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
