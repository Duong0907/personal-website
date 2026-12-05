import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getAllProjects } from '@/features/notion/services/project';
import { getAllBlogPosts } from '@/features/notion/services/blog';
import { SITE_URL } from '@/lib/constant';

const STATIC_PATHS = ['', '/about', '/projects', '/blog'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getAllProjects(), getAllBlogPosts()]);
  const lastModified = new Date();

  const staticEntries = routing.locales.flatMap((locale) =>
    STATIC_PATHS.map((path) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified,
    })),
  );

  const projectEntries = routing.locales.flatMap((locale) =>
    projects.map((project) => ({
      url: `${SITE_URL}/${locale}/projects/${project.id}`,
      lastModified,
    })),
  );

  const blogEntries = routing.locales.flatMap((locale) =>
    posts.map((post) => ({
      url: `${SITE_URL}/${locale}/blog/${post.id}`,
      lastModified,
    })),
  );

  return [...staticEntries, ...projectEntries, ...blogEntries];
}
