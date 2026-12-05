import { notion } from './notion';
import type { BlogPost } from '@/interfaces/blog';
import { cachedInProduction } from './cached-in-production';
import { NOTION_IMAGE_URL_CACHE_TTL_SECONDS } from '@/lib/constant';
import type { DataSourceRow, NotionPageResult } from '../types';

const NOTION_BLOG_DATASOURCE_ID = process.env.NOTION_BLOG_DATASOURCE_ID || '';

const mapBlogPost = (item: DataSourceRow): BlogPost => {
  const { id, properties: props = {} } = item as NotionPageResult;

  return {
    id,
    title: props.Title?.title?.[0]?.plain_text ?? 'Untitled Post',
    tags: props.Tags?.rich_text?.[0]?.plain_text ?? '',
    status: props.Status?.select?.name ?? 'N/A',
    date: props.Date?.date?.start ?? '',
  };
};

async function fetchAllBlogPosts(): Promise<BlogPost[]> {
  try {
    const response = await notion.dataSources.query({
      data_source_id: NOTION_BLOG_DATASOURCE_ID,
      filter: {
        property: 'Status',
        select: { equals: 'Published' },
        type: 'select',
      },
    });

    return response.results.map(mapBlogPost).sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    console.error('Error fetching blog posts from Notion:', error);

    return [];
  }
}

export const getAllBlogPosts = cachedInProduction(fetchAllBlogPosts, ['notion-get-all-blog-posts'], {
  tags: ['notion'],
  revalidate: NOTION_IMAGE_URL_CACHE_TTL_SECONDS,
});

export async function getBlogPostById(id: string): Promise<BlogPost | undefined> {
  const posts = await getAllBlogPosts();

  return posts.find((post) => post.id === id);
}
