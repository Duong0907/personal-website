'use client';

import Giscus from '@giscus/react';
import { useCurrentTheme } from '../theme/hooks';
import { getLocale } from 'next-intl/server';
import { useLocale } from 'next-intl';

const NEXT_PUBLIC_GITHUB_REPO = (process.env.NEXT_PUBLIC_GITHUB_REPO as `${string}/${string}`) ?? '';
const NEXT_PUBLIC_REPO_ID = process.env.NEXT_PUBLIC_REPO_ID ?? '';
const NEXT_PUBLIC_CATEGORY = process.env.NEXT_PUBLIC_CATEGORY ?? '';
const NEXT_PUBLIC_CATEGORY_ID = process.env.NEXT_PUBLIC_CATEGORY_ID ?? '';

export function Comments({ id }: { id: string }) {
  const locale = useLocale();
  const { isDarkTheme } = useCurrentTheme();

  return (
    <div className="pt-16">
      <Giscus
        term={id}
        repo={NEXT_PUBLIC_GITHUB_REPO}
        repoId={NEXT_PUBLIC_REPO_ID}
        category={NEXT_PUBLIC_CATEGORY}
        categoryId={NEXT_PUBLIC_CATEGORY_ID}
        mapping="specific"
        reactionsEnabled="1"
        inputPosition="bottom"
        theme={isDarkTheme ? 'dark' : 'light'}
        lang={locale}
        loading="lazy"
      />
    </div>
  );
}
