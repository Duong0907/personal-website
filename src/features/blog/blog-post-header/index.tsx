'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { Typography } from '@/components/ui/typography';
import type { BlogPost } from '@/interfaces/blog';
import { splitTags } from '../tags';

export function BlogPostHeader({ post, readingMinutes }: { post: BlogPost; readingMinutes: number }) {
  const t = useTranslations('blog');
  const format = useFormatter();
  const tags = splitTags(post.tags);

  return (
    <header className="mb-10 flex w-full flex-col gap-3 px-[min(96px,8vw)]">
      <Typography variant="h1" weight="bold">
        {post.title}
      </Typography>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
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
        {tags.length > 0 && <span>{tags.map((tag) => `#${tag}`).join(' ')}</span>}
        <span>{t('readingTime', { minutes: readingMinutes })}</span>
      </div>
    </header>
  );
}
